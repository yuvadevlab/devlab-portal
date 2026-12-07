# DevLab Portal Control Plane API (`apps/api`)

NestJS 11 REST, GraphQL, and WebSocket API powering DevLab Portal authentication, RS256 OIDC/JWKS signing, multi-tenant RBAC, M2M API key validation, and AI Studio app lifecycle sync.

- **Local Port:** `:4000`
- **Dev URL:** `https://devlab-portal-api-dev-3vk6wlo5vq-as.a.run.app`
- **Prod URL:** `https://devlab-portal-api-3vk6wlo5vq-as.a.run.app`
- **Root Docs:** [`../../README.md`](../../README.md) · [`../../docs/architecture.md`](../../docs/architecture.md) · [`../../docs/deployment.md`](../../docs/deployment.md)

## Core Modules

- `modules/auth` — RS256 JWT signing (`KeypairService` loading `JWT_PRIVATE_KEY` from GCP Secret Manager + SHA-256 thumbprint `kid`), OIDC discovery, `/.well-known/jwks.json`, password recovery (`auth:reset:*` in Redis).
- `modules/apps` — `RegisteredApp` CRUD, health probing, and Portal → AI Studio sync (`apps-studio-sync.helper.ts` → `AI_STUDIO_API_URL/api/v1/apps/sync-portal`).
- `modules/users` — Member listing, invitations, and per-user `allowedApps` updates (`PATCH /api/v1/users/:id`).
- `modules/api-keys` — SHA-256 `dlk_*` key issuance, revocation, and Redis-cached validation (`GET /api/v1/api-keys/validate`).
- `modules/redis` — Upstash TLS (`rediss://`) client with `REDIS_KEY_PREFIX` (`dev:portal:` / `prod:portal:`) and `prefixChannel()` pub/sub isolation.

## Commands

```bash
pnpm --filter @devlab/portal-api dev
pnpm --filter @devlab/portal-api typecheck
pnpm --filter @devlab/portal-api lint
pnpm --filter @devlab/portal-api build
```
