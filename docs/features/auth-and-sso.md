# Authentication & OIDC Single Sign-On (Dual-Lens Spec)

Covers `/login`, `/forgot-password`, `/reset-password`, and all `/auth/*` + `/oauth/*` endpoints in `devlab-portal`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Login & Cross-App SSO Handoff (`/login`)

### User Perspective (Product & UX)

- **Route:** `/login` (with optional SSO query parameters such as `client_id`, `redirect_uri`, `state`, `code_challenge`, `code_challenge_method`, `prompt=login`).
- **Target Personas:** End users, developers, operators, and admins signing into Portal directly or arriving from a downstream app (`fin-ai`, `quant-ai`, `ai-studio`).
- **User Journey:**
  1. **Direct Login:** User enters email and password in `LoginForm` and clicks **Sign In**. On success, Portal stores the session cookie/token and redirects to `/apps`.
  2. **SSO Handoff (`SsoHandoffCard`):** When redirected from a client app (e.g., `fin-ai` on `:3003` or `ai-studio` on `:3002`), the page displays the requesting application's branding (resolved via `GET /api/v1/platform/apps/:appId/branding`).
  3. **Already Authenticated Fast-Path:** If the user already holds a valid Portal session and `prompt=login` is not forced, `LoginView` lets the user continue seamlessly or switch accounts cleanly.
  4. **Account Switching:** Clicking **Switch Account** clears the local session and forces fresh credential entry (`prompt=login`) so the new user's identity flows back to the requesting app.
- **UI States:**
  - **Loading:** Submit button disables with spinner while `POST /auth/login` or `GET /oauth/authorize` is in flight.
  - **Validation / Auth Error:** `AuthToastListener` (`utils/auth-toast.ts`) surfaces inline field errors or toast notifications for invalid credentials, disabled accounts, or throttled attempts.
  - **App Access Denied:** If the authenticated user lacks `UserAppAccess` for the requesting `client_id`, the downstream app renders `AccessDeniedScreen` (`403`).

### Technical Perspective (End-to-End Trace)

- **Frontend Modules (`apps/web/src/features/auth/`):**
  - Page: `apps/web/src/app/(auth)/login/page.tsx`
  - Components: `LoginView` (`components/login-view.tsx`), `LoginForm` (`components/login-form.tsx`), `SsoHandoffCard` (`components/sso-handoff-card.tsx`), `AuthToastListener` (`components/auth-toast-listener.tsx`)
  - Types & Utils: `features/auth/types.ts`, `features/auth/utils/auth-toast.ts`
- **Backend Endpoints (`apps/api/src/modules/auth/auth.controller.ts`):**
  - `POST /auth/login` — Guarded by `@UseGuards(ThrottlerGuard)` to prevent brute-force attempts; verifies credentials with bcrypt/Argon2, issues RS256 JWT signed by `KeypairService`, and returns user profile + token.
  - `GET /auth/me` — Guarded by `@UseGuards(AuthGuard)`; returns the authenticated user, tenant, role, and `appAccess` claims.
  - `POST /auth/register` remains in the API contract but requires authentication and always returns `404`; self-registration is disabled. User provisioning is admin-only through `POST /api/v1/users`.
  - `GET /oauth/authorize` — Validates `client_id`, `redirect_uri` against `RegisteredApp.allowedRedirects`, generates a single-use authorization code stored in Redis (`SET` with short TTL, supporting PKCE `code_challenge`), and redirects back to `redirect_uri?code=...&state=...`.
  - `POST /oauth/token` — Exchanges the single-use authorization code (+ `code_verifier` for PKCE) from Redis for an RS256-signed JWT (`access_token` / `id_token`).

```mermaid
sequenceDiagram
  autonumber
  participant App as Downstream App (FinAI / AI Studio)
  participant Web as Portal Web (/login)
  participant API as Portal API (AuthController)
  participant Redis as Upstash Redis
  participant Secret as KeypairService (RS256)

  App->>Web: Redirect to /login?client_id=...&redirect_uri=...&code_challenge=...
  Web->>API: GET /api/v1/platform/apps/:appId/branding
  API-->>Web: App branding & status
  Web->>API: POST /auth/login (email, password)
  API->>Secret: Sign RS256 session JWT
  API-->>Web: Session token + user claims
  Web->>API: GET /oauth/authorize?client_id=...&redirect_uri=...&code_challenge=...
  API->>Redis: Store single-use auth code + PKCE challenge (TTL)
  API-->>App: 302 Redirect -> redirect_uri?code=...&state=...
  App->>API: POST /oauth/token (code, code_verifier)
  API->>Redis: Fetch & delete single-use auth code
  API->>Secret: Sign RS256 access_token (with role, tenantId, appAccess)
  API-->>App: { access_token, token_type: "Bearer", expires_in }
```

---

## 2. Forgot Password (`/forgot-password`)

### User Perspective (Product & UX)

- **Route:** `/forgot-password`
- **User Journey:** User enters their account email in `ForgotPasswordForm` and clicks **Send Reset Link**. Portal always returns a non-enumerating confirmation message instructing the user to check their inbox.
- **UI States:** Email format validation, throttled submission feedback, and confirmation banner.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(auth)/forgot-password/page.tsx` → `ForgotPasswordView` → `ForgotPasswordForm`
- **Backend:** `POST /auth/forgot-password` (`auth.controller.ts`, `@UseGuards(ThrottlerGuard)`) generates a time-limited reset token and dispatches recovery instructions without leaking whether the email exists.

---

## 3. Reset Password (`/reset-password`)

### User Perspective (Product & UX)

- **Route:** `/reset-password?token=...`
- **User Journey:**
  1. User opens the reset link containing a token.
  2. `ResetPasswordForm` (`ResetPasswordInputs`) validates password strength and confirmation match.
  3. On submit, `ResetPasswordSuccess` renders with a direct link back to `/login`.
- **UI States:** Missing/expired token error state, password mismatch validation, loading spinner, and `ResetPasswordSuccess` completion card.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(auth)/reset-password/page.tsx` → `ResetPasswordView` → `ResetPasswordForm` → `ResetPasswordInputs` / `ResetPasswordSuccess`
- **Backend:** `POST /auth/reset-password` (`auth.controller.ts`, `@UseGuards(ThrottlerGuard)`) verifies the reset token, hashes the new password, invalidates the reset token, and records an audit event.
