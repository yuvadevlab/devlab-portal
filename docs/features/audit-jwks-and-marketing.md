# Audit Logs, JWKS Settings, Platform APIs & Marketing (Dual-Lens Spec)

Covers `/audit`, `/settings`, `/.well-known/*`, `/api/v1/platform/*`, `/health`, and all 7 `(marketing)` routes in `devlab-portal`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Security Audit Trail (`/audit`)

### User Perspective (Product & UX)

- **Route:** `/audit` (inside `(dashboard)`)
- **Target Personas:** `ADMIN`, `SUPER_ADMIN`, security reviewers.
- **User Journey:** Displays a chronological ledger of sensitive ecosystem actions (user logins, failed auth attempts, app registrations, kill-switch toggles, role/access changes, API key creations/revocations) with actor email, action type, target resource, IP/metadata, and timestamp.
- **UI States:** Filterable/paginated table, loading state, and empty state when no logs match filters.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/audit/page.tsx`
- **Backend:**
  - REST: `GET /api/v1/audit-logs` (`apps/api/src/modules/audit/audit.controller.ts`, `@UseGuards(AuthGuard)`)
  - GraphQL: `apps/api/src/modules/audit/audit.resolver.ts` (`@UseGuards(AuthGuard)`)
  - Storage: PostgreSQL `AuditLog` table ordered descending by timestamp.

---

## 2. OIDC & JWKS Cryptographic Settings (`/settings`)

### User Perspective (Product & UX)

- **Route:** `/settings` (inside `(dashboard)`)
- **Target Personas:** `ADMIN`, `SUPER_ADMIN`, `DEVELOPER` integrating external services.
- **User Journey:**
  1. `SettingsView` presents the Portal OIDC discovery endpoints (`/.well-known/openid-configuration`, `/.well-known/jwks.json`, `/.well-known/public.pem`).
  2. `JwksViewer` renders the active RS256 public key ID (`kid`), algorithm (`RS256`), modulus/exponent JWK JSON, and copyable PEM block so downstream apps (`fin-ai`, `ai-studio`, external clients) can verify Portal JWTs offline.

### Technical Perspective (End-to-End Trace)

- **Frontend (`apps/web/src/features/settings/`):**
  - Page: `apps/web/src/app/(dashboard)/settings/page.tsx`
  - Components: `SettingsView` (`components/settings-view.tsx`), `JwksViewer` (`components/jwks-viewer.tsx`)
  - API Clients: `getJwks` (`api/get-jwks.ts`), `getOidcConfig` (`api/get-oidc-config.ts`)
- **Backend (`apps/api/src/modules/auth/jwks.controller.ts`):**
  - `GET /.well-known/jwks.json` — Serves the active RS256 public JWK Set from `KeypairService` (backed by GCP Secret Manager `JWT_PRIVATE_KEY`).
  - `GET /.well-known/public.pem` — Serves the raw SPKI PEM public key.
  - `GET /.well-known/openid-configuration` — Serves standard OIDC discovery metadata (issuer, `authorization_endpoint`, `token_endpoint`, `jwks_uri`).

---

## 3. Shared Platform & Health Endpoints

- **Platform Controller (`apps/api/src/modules/platform/platform.controller.ts`, `/api/v1/platform`):**
  - `GET /api/v1/platform/apps/:appId/status` (and alias `/api/v1/platform/status/:appId`) — Publicly polled by downstream apps (`fin-ai`, `ai-studio`) to check `ACTIVE` vs `MAINTENANCE` kill-switch state.
  - `GET /api/v1/platform/apps/:appId/branding` — Returns app title, icon/avatar metadata, and theme hints for `/login` SSO handoff cards.
  - `GET /api/v1/platform/navigation` — Returns dynamic sidebar navigation items.
  - `GET /api/v1/platform/tenants` & `POST /api/v1/platform/tenants` (`@UseGuards(AuthGuard)`) — Lists and creates multi-tenant workspaces.
  - `GET /api/v1/platform/telemetry` — Returns aggregated platform health & runtime telemetry.
- **Health Controller (`apps/api/src/modules/health/health.controller.ts`):**
  - `GET /health` and `GET /api/v1/health` — Readiness/liveness probe verifying API availability, PostgreSQL connectivity, and Redis status.

---

## 4. Public Marketing & Developer Showcase (`(marketing)`)

### User Perspective (Product & UX)

All 7 marketing routes render inside `PublicHeader` + `PublicFooter` (`apps/web/src/features/marketing/components/`) using semantic CSS (`marketing.css`, `marketing-header-hero.css`, `marketing-sections-cards.css`, `marketing-footer.css`) with zero utility soup:

| Route               | Key Sections & Purpose                                                                                                                                                            |
| :------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | `HeroSection`, `WorkflowSection`, `ArchitectureSection`, `EcosystemFleetSection`, `FaqSection`, `CtaBannerSection` — Primary entry point explaining the Yuva DevLab Control Plane |
| `/about`            | Platform engineering story, design principles, and direct contact (`yuva.devlab@gmail.com`)                                                                                       |
| `/architecture`     | Interactive breakdown of RS256 OIDC, JWKS verification, Redis auth codes, and multi-tenant isolation                                                                              |
| `/developers`       | Quickstart for `@yuva-devlab/auth-client` (TS) and `devlab-auth` (Python)                                                                                                         |
| `/ecosystem`        | Live catalog of deployed production apps (`data/ecosystem-fleet.ts`: `devlab-portal`, `fin-ai`, `devlab-ai-studio`, `devlab-shared`)                                              |
| `/privacy-policy`   | Data collection, session cookies, and security disclosures                                                                                                                        |
| `/terms-of-service` | Platform usage terms                                                                                                                                                              |

### Technical Perspective (End-to-End Trace)

- **Pages:** `apps/web/src/app/(marketing)/{page,about,architecture,developers,ecosystem,privacy-policy,terms-of-service}/page.tsx`
- **Feature Modules:** `apps/web/src/features/marketing/{components,data/ecosystem-fleet.ts,styles/*.css}`
- **Rendering:** Static/SSR Next.js App Router marketing pages with `AppAvatar` and semantic `@yuva-devlab/tokens` theming.
