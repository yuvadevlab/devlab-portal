# DevLab Portal — Cloud Deployment & Infrastructure Runbook

**Maintainer:** Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))  
**Stack:** Next.js 15 (Vercel `iad1`), NestJS 11 (Google Cloud Run `us-east1`), Neon PostgreSQL (`aws-us-east-1`), Upstash Redis (`us-east-1`), Infisical + GCP Secret Manager

---

## 1. Deployed Infrastructure Topology

```mermaid
flowchart TD
    Client["User Browser / Consumer Services"]
    Web["Portal Web (Vercel)<br/>staging: portal-staging-yuvadevlab.vercel.app<br/>prod: portal-yuvadevlab.vercel.app"]
    API["Portal API (Cloud Run us-east1)<br/>staging: devlab-portal-api-staging<br/>prod: devlab-portal-api"]
    DB[("Neon Postgres (devlab-us-east)<br/>staging: br-red-smoke-bm4g7al5 / devlab_portal<br/>prod: br-broad-boat-bmwd5vjt / devlab_portal")]
    Redis[("Upstash Redis (us-east-1)<br/>staging: staging:portal:<br/>prod: prod:portal:")]
    Secret["Infisical + GCP Secret Manager<br/>staging: devlab-portal-jwt-private-key-staging<br/>prod: devlab-portal-jwt-private-key-prod"]
    Consumers["Deployed Consumers<br/>FinAI (fin-ai), AI Studio (ai-studio) & QuantAI (quant-ai)"]

    Client -->|HTTPS| Web
    Web -->|REST / GraphQL / WS| API
    API -->|Pooled TLS| DB
    API -->|rediss:// TLS| Redis
    Secret -->|Mounted as JWT_PRIVATE_KEY| API
    Consumers -.->|Verify JWT via /.well-known/jwks.json| API
```

---

## 2. Environment Matrix

| Component                       | Staging (`main` auto-deploy)                                      | Production (`promote-*` manual)                           |
| ------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- |
| **Portal Web (Vercel)**         | `https://portal-staging-yuvadevlab.vercel.app`                    | `https://portal-yuvadevlab.vercel.app`                    |
| **Portal API (Cloud Run)**      | `https://devlab-portal-api-staging-293436328335.us-east1.run.app` | `https://devlab-portal-api-293436328335.us-east1.run.app` |
| **Neon DB (`devlab-us-east`)**  | Branch `staging` (`devlab_portal`)                                | Branch `production` (`devlab_portal`)                     |
| **Upstash Redis (`us-east-1`)** | `REDIS_KEY_PREFIX=staging:portal:`                                | `REDIS_KEY_PREFIX=prod:portal:`                           |
| **RSA Signing Key Secret**      | `devlab-portal-jwt-private-key-staging:latest`                    | `devlab-portal-jwt-private-key-prod:latest`               |

---

## 3. Required Cloud Run (`apps/api`) Environment Variables

| Variable                  | Description                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                | `production` on Cloud Run                                                                                            |
| `DATABASE_URL`            | Pooled Neon PostgreSQL connection string for `devlab_portal`                                                         |
| `REDIS_URL`               | Upstash TLS connection string (`rediss://default:...@proper-oyster-133909.upstash.io:6379`)                          |
| `REDIS_KEY_PREFIX`        | Namespace isolation prefix (`dev:portal:` for dev, `prod:portal:` for prod)                                          |
| `JWT_PRIVATE_KEY`         | Mounted from GCP Secret Manager (`devlab-portal-jwt-private-key-{dev,prod}:latest`)                                  |
| `JWT_PREVIOUS_PUBLIC_KEY` | Optional SPKI PEM for zero-downtime key rotation in `/.well-known/jwks.json`                                         |
| `OIDC_ISSUER`             | Must match downstream `DEVLAB_PORTAL_API_URL` exactly (e.g. `https://devlab-portal-api-dev-3vk6wlo5vq-as.a.run.app`) |
| `PORTAL_ORIGIN`           | Portal Web origin (`https://portal-dev-yuvadevlab.vercel.app` or `https://portal-yuvadevlab.vercel.app`)             |
| `CORS_ALLOWED_ORIGINS`    | Comma-separated origins for Portal, FinAI, AI Studio, UI Docs, and UI Storybook                                      |
| `AI_STUDIO_API_URL`       | Target AI Studio Control Plane API for app lifecycle sync                                                            |
| `SESSION_SECRET`          | Random 64+ char session signing secret                                                                               |

---

## 4. Required Vercel (`apps/web`) Environment Variables

| Variable                            | `Preview` (`dev` branch)                                | `Production` (`main` branch)                        |
| ----------------------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_DEVLAB_PORTAL_API_URL` | `https://devlab-portal-api-dev-3vk6wlo5vq-as.a.run.app` | `https://devlab-portal-api-3vk6wlo5vq-as.a.run.app` |
| `NEXT_PUBLIC_APP_URL`               | `https://portal-dev-yuvadevlab.vercel.app`              | `https://portal-yuvadevlab.vercel.app`              |
| `NEXT_PUBLIC_FINAI_URL`             | `https://fin-ai-dev-yuvadevlab.vercel.app`              | `https://fin-ai-yuvadevlab.vercel.app`              |

---

## 5. Key Rotation Procedure (Zero-Downtime)

1. Add a new version to `devlab-portal-jwt-private-key-{dev,prod}` in GCP Secret Manager.
2. Temporarily set `JWT_PREVIOUS_PUBLIC_KEY` to the outgoing public PEM so in-flight 1h JWTs remain valid in `/.well-known/jwks.json`.
3. Roll a new Cloud Run revision — `KeypairService` derives a new SHA-256 thumbprint `kid`, and downstream `@yuva-devlab/auth-server` / `devlab-auth` clients automatically refresh JWKS on the new `kid`.
4. Remove `JWT_PREVIOUS_PUBLIC_KEY` after 1 hour.

---

## 6. Database Schema Updates

```bash
export DATABASE_URL="postgresql://..."
pnpm db:push
```

> **Note:** Never run destructive database resets or `db:seed` against production without explicit verification.
