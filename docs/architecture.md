# DevLab Portal — System Architecture & Reference

**Maintainer:** Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))  
**Repository:** `devlab-portal` | **Related:** [`../README.md`](../README.md) · [`deployment.md`](deployment.md) · [`../SECURITY.md`](../SECURITY.md)

---

## 1. Executive Summary

**DevLab Portal** is the centralized Identity Provider (IdP), OIDC/JWKS authority, multi-tenant RBAC manager, and M2M API key control plane for the deployed Yuva DevLab ecosystem:

- **FinAI (`fin-ai`)** — AI Financial Intelligence platform (`Web :3003` / `API :4003`)
- **QuantAI (`quant-ai`)** — Indian Market Research & Strategy Lab (`Web :3004` / `API :4004` / `Engine :8004`)
- **DevLab AI Studio (`ai-studio`)** — Central AI Gateway & Agent Control Plane (`Web :3002` / `API :4002` / `Gateway :8002`)

---

## 2. Service & Port Matrix

| Component                    | Local Port                  | Staging URL                                                 | Production URL                                      |
| ---------------------------- | --------------------------- | ----------------------------------------------------------- | --------------------------------------------------- |
| **Portal Web (`apps/web`)**  | `:3001`                     | https://portal-staging-yuvadevlab.vercel.app                | https://portal-yuvadevlab.vercel.app                |
| **Portal API (`apps/api`)**  | `:4001`                     | `https://devlab-portal-api-staging-3vk6wlo5vq-ue.a.run.app` | `https://devlab-portal-api-3vk6wlo5vq-ue.a.run.app` |
| **FinAI Web / API**          | `:3003` / `:4003`           | https://fin-ai-staging-yuvadevlab.vercel.app                | https://fin-ai-yuvadevlab.vercel.app                |
| **QuantAI Web / API / Eng**  | `:3004` / `:4004` / `:8004` | https://quant-ai-staging-yuvadevlab.vercel.app              | https://quant-ai-yuvadevlab.vercel.app              |
| **AI Studio Web / API / GW** | `:3002` / `:4002` / `:8002` | https://ai-studio-staging-yuvadevlab.vercel.app             | https://ai-studio-yuvadevlab.vercel.app             |

---

## 3. Core Subsystems

### 3.1 Portal Web Console (`apps/web` — Next.js 15 App Router)

- **Apps Registry (`/apps`):** Register/manage ecosystem apps, toggle maintenance mode, configure callback URLs, and push lifecycle updates to AI Studio. Uses `AppAvatar` (favicon probe with colored monogram initials fallback) and `PortalInfoDialog` explainers.
- **Team & App Access (`/team`):** Invite members, assign RBAC roles (`super_admin`, `admin`, `developer`, `member`), and edit per-user `allowedApps` (`PATCH /api/v1/users/:id`).
- **IAM & API Keys (`/iam`):** Issue and revoke `dlk_*` M2M API keys with scoped permissions and rate limits.
- **Audit & Settings (`/audit`, `/settings`):** Inspect audit events, OIDC discovery (`/.well-known/openid-configuration`), and active RS256 JWKS (`/.well-known/jwks.json`).

### 3.2 Control Plane API (`apps/api` — NestJS 11 + Prisma 7)

- **Keypair & JWKS (`KeypairService`):** Loads persistent 2048-bit RSA PKCS#8 keypair from `JWT_PRIVATE_KEY` (GCP Secret Manager) or local `.keys/`, derives `kid` from `jose.calculateJwkThumbprint(jwk, "sha256")`, and optionally serves `JWT_PREVIOUS_PUBLIC_KEY` during rotation.
- **JWT Claims:** `sub`, `email`, `email_verified`, `name`, `role`, `tenant_id`, `tenant_slug`, `tenant_name`, `apps` (`allowedApps`), `iss` (`OIDC_ISSUER`).
- **Redis (`RedisService`):** Connects over TLS (`rediss://`) to Upstash `devlab-redis` with `REDIS_KEY_PREFIX` (`dev:portal:` in dev, `prod:portal:` in prod) isolating keys (`auth:reset:*`, `oauth:code:*`, `api_key:*`, `app:health:*`) and prefixed pub/sub channels (`app.state.changed`).
- **AI Studio Sync (`apps-studio-sync.helper.ts`):** Signs short-lived admin JWTs to push `RegisteredApp` creates/updates/status changes to `AI_STUDIO_API_URL/api/v1/apps/sync-portal`.

---

## 4. Consumer Integration Matrix

| Consumer        | Direction     | Mechanism         | Endpoint / Claim                                                                               | Purpose                                                                               |
| --------------- | ------------- | ----------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **`fin-ai`**    | Inbound       | OIDC / JWKS + SSO | `GET /.well-known/jwks.json`, `/login?app=fin-ai`                                              | Verifies user sessions (`apps` includes `fin-ai`) and tenant context.                 |
| **`quant-ai`**  | Inbound       | OIDC / JWKS + SSO | `GET /.well-known/jwks.json`, `/login?app=quant-ai`                                            | Verifies user sessions (`apps` includes `quant-ai`) and tenant context.               |
| **`ai-studio`** | Bidirectional | JWKS + M2M + Sync | `GET /.well-known/jwks.json`, `GET /api/v1/api-keys/validate`, `POST /api/v1/apps/sync-portal` | Validates user JWTs (`ai-studio`), `dlk_*` M2M keys, and receives app registry syncs. |

---

## 5. Data Model (`prisma/schema.prisma`)

- **`Tenant`:** Multi-tenant isolation boundary (`slug`, `isActive`).
- **`User`:** Identity, bcrypt password hash, `role`, `allowedApps`, `tenantId`.
- **`Session`:** Tracked refresh/session records.
- **`RegisteredApp`:** Ecosystem app registry (`appId`, `slug`, `originUrl`, `apiUrl`, `callbackUrls`, `healthUrl`, `themeColor`, `iconUrl`, `isActive`, `maintenanceNote`).
- **`ApiKey`:** SHA-256 hashed `dlk_*` keys with `scopes`, `rateLimitPerMin`, `expiresAt`, `revokedAt`, `tenantId`.
- **`AuditLog` & `NavigationItem`:** Governance trail and dynamic portal navigation metadata.

---

## 6. Local Commands

```bash
pnpm install
pnpm db:push
pnpm db:seed
pnpm dev        # Web (:3001) + API (:4001)
pnpm check      # ESLint + TypeScript check
```
