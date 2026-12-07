# Team RBAC & IAM API Keys (Dual-Lens Spec)

Covers `/team`, `/iam`, `/api/v1/users/*`, and `/api/v1/api-keys/*` (REST + GraphQL) in `devlab-portal`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Team & Per-App RBAC Management (`/team`)

### User Perspective (Product & UX)

- **Route:** `/team` (inside `(dashboard)`)
- **Target Personas:** `SUPER_ADMIN`, `ADMIN`
- **User Journey:**
  1. **Role Hierarchy Overview:** `RoleHierarchy` explains the 5 ecosystem roles (`SUPER_ADMIN` > `ADMIN` > `DEVELOPER` > `OPERATOR` > `USER`).
  2. **Member Directory:** `TeamTable` lists all tenant members, their global role, account status, and assigned applications.
  3. **Invite Member:** Clicking **Invite Member** opens `InviteMemberModal` (`InviteMemberForm`), where an admin specifies email, name, global role, and initial per-app access checkboxes (`AppAccessChecklist`).
  4. **Edit Member & Per-App Access:** Clicking a member opens `EditMemberAccessModal` to promote/demote their role or toggle granular `UserAppAccess` entries per registered application (`fin-ai`, `ai-studio`, etc.).
- **UI States:**
  - **Loading:** Table skeleton while `getTeamMembers` resolves.
  - **Permission Guard:** Non-admin users see read-only or restricted views; mutating actions require `ADMIN` or `SUPER_ADMIN`.
  - **Validation:** Prevents demoting the last `SUPER_ADMIN` or assigning invalid roles.

### Technical Perspective (End-to-End Trace)

- **Frontend Modules (`apps/web/src/features/team/`):**
  - Page: `apps/web/src/app/(dashboard)/team/page.tsx`
  - Components: `TeamView` (`components/team-view.tsx`), `RoleHierarchy` (`components/role-hierarchy.tsx`), `TeamTable` (`components/team-table.tsx`), `InviteMemberModal` + `InviteMemberForm`, `EditMemberAccessModal`, `AppAccessChecklist`
  - API Clients: `getTeamMembers` (`api/get-team-members.ts`), `inviteMember` (`api/invite-member.ts`), `updateMember` (`api/update-member.ts`)
- **Backend Endpoints (`apps/api/src/modules/users/users.controller.ts`):**
  - `GET /api/v1/users` (`@UseGuards(AuthGuard)`) — Returns tenant users joined with `UserAppAccess` records.
  - `POST /api/v1/users` (`@UseGuards(AuthGuard)`) — Creates/invites user, hashes initial/temporary credentials, creates `UserAppAccess` rows, and logs an audit entry.
  - `PATCH /api/v1/users/:id` (`@UseGuards(AuthGuard)`) — Updates global role, active status, and replaces/syncs `UserAppAccess` app assignments.

---

## 2. IAM Service API Keys (`/iam`)

### User Perspective (Product & UX)

- **Route:** `/iam` (inside `(dashboard)`)
- **Target Personas:** `DEVELOPER`, `ADMIN`, `SUPER_ADMIN`
- **User Journey:**
  1. **IAM Metrics:** `IamMetrics` displays active keys, expiring keys, and total service credentials.
  2. **Key Inventory:** `ApiKeysTable` lists existing keys by name, prefix (e.g., `dlk_live_...`), scopes, creation date, and last-used timestamp.
  3. **Generate API Key:** Clicking **Create API Key** opens `ApiKeyModal` (`ApiKeyForm`). After submission, `ApiKeyRevealPane` displays the plaintext secret **exactly once** with a one-click copy button and warning that it cannot be retrieved again.
  4. **Revoke Key:** Clicking **Revoke** immediately invalidates the key so downstream services calling `/api/v1/api-keys/validate` reject it.
- **UI States:**
  - **One-Time Reveal:** `ApiKeyRevealPane` warns the user before closing the modal.
  - **Empty State:** Prompts the developer to issue their first machine-to-machine key.

### Technical Perspective (End-to-End Trace)

- **Frontend Modules (`apps/web/src/features/iam/`):**
  - Page: `apps/web/src/app/(dashboard)/iam/page.tsx`
  - Components: `IamView`, `IamMetrics`, `ApiKeysTable`, `ApiKeyModal`, `ApiKeyForm`, `ApiKeyRevealPane`
  - API Clients: `getApiKeys`, `createApiKey`, `revokeApiKey`
- **Backend Endpoints (`apps/api/src/modules/api-keys/`):**
  - REST (`api-keys.controller.ts`):
    - `POST /api/v1/api-keys` (`@UseGuards(AuthGuard)`) — Generates cryptographically random key, stores SHA-256 hash + prefix in PostgreSQL, returns plaintext key once.
    - `GET /api/v1/api-keys` (`@UseGuards(AuthGuard)`) — Lists non-secret key metadata (`id`, `name`, `prefix`, `scopes`, `createdAt`, `expiresAt`).
    - `DELETE /api/v1/api-keys/:id` (`@UseGuards(AuthGuard)`) — Revokes/deletes key and writes audit event.
    - `GET /api/v1/api-keys/validate` — Machine-to-machine validation endpoint used by ecosystem services.
  - GraphQL (`api-keys.resolver.ts`): Provides `@UseGuards(AuthGuard)` query/mutation parity for API key management.
