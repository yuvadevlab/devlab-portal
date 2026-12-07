# DevLab Portal — Dual-Lens Features & Screens Catalog

This catalog documents **100% of DevLab Portal's user-facing screens, public marketing routes, and backend API modules** through two complementary lenses:

1. **User Perspective (Product & UX):** Route URL, target persona/roles, step-by-step user journey, interactive controls, and UI states (loading, empty, validation, maintenance kill-switch, and `403` access denied).
2. **Technical Perspective (End-to-End Trace):** Next.js App Router route → React feature components & hooks → REST/GraphQL/OIDC API endpoints → NestJS Guards & Services → PostgreSQL (`Prisma`) / Redis / GCP Secret Manager, plus Mermaid sequence diagrams.

> **Author & Contact:** [Yuva DevLab](mailto:yuva.devlab@gmail.com) (`yuva.devlab@gmail.com`)  
> **Related Docs:** [Root README](../../README.md) · [Architecture](../architecture.md) · [Deployment](../deployment.md) · [Web App](../../apps/web/README.md) · [API Service](../../apps/api/README.md)

---

## Feature Specification Modules

| Module                                         | Covered Routes & Endpoints                                                                                                 | Spec Document                                                        |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| **Authentication & OIDC SSO**                  | `/login`, `/forgot-password`, `/reset-password`, `/auth/*`, `/oauth/*`                                                     | [auth-and-sso.md](./auth-and-sso.md)                                 |
| **App Registry, Kill-Switch & Supervisor**     | `/apps`, `/api/v1/apps/*`, `/api/v1/supervisor/*`                                                                          | [apps-registry-and-supervisor.md](./apps-registry-and-supervisor.md) |
| **Team RBAC & IAM API Keys**                   | `/team`, `/iam`, `/api/v1/users/*`, `/api/v1/api-keys/*`                                                                   | [team-rbac-and-iam.md](./team-rbac-and-iam.md)                       |
| **Audit, JWKS Settings, Platform & Marketing** | `/audit`, `/settings`, `/api/v1/audit-logs`, `/.well-known/*`, `/api/v1/platform/*`, `/health`, all 7 `(marketing)` routes | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md)         |

---

## Complete Route & Role Matrix

### Authenticated Console & Auth Routes

| Route              | Route Group   | Primary Feature Component                                             | Minimum Role                                           | Detailed Spec                                                        |
| :----------------- | :------------ | :-------------------------------------------------------------------- | :----------------------------------------------------- | :------------------------------------------------------------------- |
| `/login`           | `(auth)`      | `LoginView`, `LoginForm`, `SsoHandoffCard`                            | Public                                                 | [auth-and-sso.md](./auth-and-sso.md)                                 |
| `/forgot-password` | `(auth)`      | `ForgotPasswordView`, `ForgotPasswordForm`                            | Public                                                 | [auth-and-sso.md](./auth-and-sso.md)                                 |
| `/reset-password`  | `(auth)`      | `ResetPasswordView`, `ResetPasswordForm`                              | Public (with reset token)                              | [auth-and-sso.md](./auth-and-sso.md)                                 |
| `/apps`            | `(dashboard)` | `AppsView`, `AppGrid`, `AppSettingsDrawer`, `ProcessSupervisorDrawer` | `USER`+ (admin controls require `ADMIN`/`SUPER_ADMIN`) | [apps-registry-and-supervisor.md](./apps-registry-and-supervisor.md) |
| `/team`            | `(dashboard)` | `TeamView`, `TeamTable`, `InviteMemberModal`, `EditMemberAccessModal` | `ADMIN` / `SUPER_ADMIN`                                | [team-rbac-and-iam.md](./team-rbac-and-iam.md)                       |
| `/iam`             | `(dashboard)` | `IamView`, `IamMetrics`, `ApiKeysTable`, `ApiKeyModal`                | `DEVELOPER` / `ADMIN` / `SUPER_ADMIN`                  | [team-rbac-and-iam.md](./team-rbac-and-iam.md)                       |
| `/audit`           | `(dashboard)` | Audit Log Viewer inside `DashboardShell`                              | `ADMIN` / `SUPER_ADMIN`                                | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md)         |
| `/settings`        | `(dashboard)` | `SettingsView`, `JwksViewer`                                          | `ADMIN` / `SUPER_ADMIN`                                | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md)         |

### Public Marketing Routes

| Route               | Purpose                                                                                       | Spec                                                         |
| :------------------ | :-------------------------------------------------------------------------------------------- | :----------------------------------------------------------- |
| `/`                 | Ecosystem Control Plane hero, workflow, architecture overview, FAQ, CTA                       | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/about`            | Platform mission, engineering philosophy, and author contact                                  | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/architecture`     | Deep-dive into RS256 OIDC, multi-tenant RBAC, and gateway architecture                        | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/developers`       | SDK integration guide (`@yuva-devlab/auth-client`, `devlab-auth`)                             | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/ecosystem`        | Live deployed fleet showcase (`devlab-portal`, `fin-ai`, `devlab-ai-studio`, `devlab-shared`) | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/privacy-policy`   | Ecosystem privacy policy and data handling commitments                                        | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |
| `/terms-of-service` | Terms of service for ecosystem apps and APIs                                                  | [audit-jwks-and-marketing.md](./audit-jwks-and-marketing.md) |

---

## Dashboard Shell & Global Context

All `(dashboard)` routes render inside `DashboardShell` (`apps/web/src/features/dashboard/components/dashboard-shell.tsx`), which orchestrates:

- **Navigation Sync:** Calls `getNavigation` (`GET /api/v1/platform/navigation`) to render sidebar items filtered by role and active tenant.
- **Tenant Switcher & Creation:** Uses `getTenants` (`GET /api/v1/platform/tenants`) and `createTenant` (`POST /api/v1/platform/tenants`) via `DashboardModals` and `DashboardModalsContext`.
- **Telemetry Banner:** Reads `getTelemetry` (`GET /api/v1/platform/telemetry`) for live ecosystem health indicators.
- **Global Actions:** `useDashboardActions` coordinates logout, tenant switching, and cross-app SSO launches.
