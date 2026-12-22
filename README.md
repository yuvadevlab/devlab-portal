# DevLab Portal — Central Identity Authority, Tenant Governance & Control Plane

<p align="center">
  <img src="https://img.shields.io/badge/status-active-brightgreen" alt="Status" />
  <img src="https://img.shields.io/badge/license-MIT-emerald" alt="License" />
  <img src="https://img.shields.io/badge/typescript-5.x-blue" alt="TypeScript" />
  <img src="https://img.shields.io/badge/nestjs-11-E0234E" alt="NestJS" />
  <img src="https://img.shields.io/badge/next.js-15.5-black" alt="Next.js" />
  <img src="https://img.shields.io/badge/prisma-7.10-2D3748" alt="Prisma" />
  <img src="https://img.shields.io/badge/redis-upstash-DC382D" alt="Redis" />
</p>

**DevLab Portal** is the centralized Identity Provider (IdP), RS256/JWKS authority, multi-tenant RBAC manager, and M2M API key control plane for the deployed Yuva DevLab ecosystem (**FinAI** and **DevLab AI Studio**).

---

## Governance & Architecture Documentation

- **System Specification:** [`docs/architecture.md`](docs/architecture.md) — Data models, live URL/port matrix, auth flows, and environment configuration.
- **Dual-Lens Features & Screens:** [`docs/features/README.md`](docs/features/README.md) — 100% coverage of every UI screen, marketing page, and API endpoint from both User (UX) and Technical perspectives.
- **Deployment Runbook:** [`docs/deployment.md`](docs/deployment.md) — Vercel, Google Cloud Run, Neon Postgres, Upstash Redis, and GCP Secret Manager topology.
- **App Guides:** [`apps/web/README.md`](apps/web/README.md) · [`apps/api/README.md`](apps/api/README.md)
- **Architecture Decision Records (`docs/adr/`):**
  - [ADR 0001: Centralized SSO Control Plane & Asymmetric RS256 Tokens](docs/adr/0001-centralized-sso-control-plane-rs256.md)
  - [ADR 0002: SHA-256 Hashed API Keys & Sub-Millisecond Redis Kill Switch](docs/adr/0002-sha256-hashed-api-keys-and-redis-kill-switch.md)
- **Security & Contributing:** [`SECURITY.md`](SECURITY.md) | [`CONTRIBUTING.md`](CONTRIBUTING.md) | [`AGENTS.md`](AGENTS.md)
- **Rules & Specialized Agents:** [`.agents/rules/00-core-invariants.md`](.agents/rules/00-core-invariants.md) · [`portal-console.agent.md`](.agents/agents/portal-console.agent.md) · [`gateway-key-manager.agent.md`](.agents/agents/gateway-key-manager.agent.md) · [`audit-compliance.agent.md`](.agents/agents/audit-compliance.agent.md)
- **Maintainer:** Yuva DevLab ([yuva.devlab@gmail.com](mailto:yuva.devlab@gmail.com))

---

## Live Environment & Port Matrix

| Surface                                   | Local Port                             | Dev Environment                                 | Production Environment                      |
| ----------------------------------------- | -------------------------------------- | ----------------------------------------------- | ------------------------------------------- |
| **Portal Web Console (`apps/web`)**       | `:3000`                                | https://portal-dev-yuvadevlab.vercel.app        | https://portal-yuvadevlab.vercel.app        |
| **Portal Control Plane API (`apps/api`)** | `:4000`                                | `devlab-portal-api-dev-3vk6wlo5vq-as.a.run.app` | `devlab-portal-api-3vk6wlo5vq-as.a.run.app` |
| **FinAI (`fin-ai`)**                      | Web `:3001` / API `:4001`              | https://fin-ai-dev-yuvadevlab.vercel.app        | https://fin-ai-yuvadevlab.vercel.app        |
| **DevLab AI Studio (`ai-studio`)**        | Web `:3002` / API `:4002` / GW `:8002` | https://ai-studio-dev-yuvadevlab.vercel.app     | https://ai-studio-yuvadevlab.vercel.app     |

---

## Architecture Overview

```mermaid
graph TD
    subgraph Clients
        Browser["Operators & Members"]
        M2M["Service Clients (dlk_* Bearer Key)"]
    end

    subgraph Portal["DevLab Portal"]
        Web["Portal Web Console<br/>Next.js 15 (:3000)"]
        API["Portal Control Plane API<br/>NestJS 11 (:4000)"]
        Secret["GCP Secret Manager<br/>JWT_PRIVATE_KEY (RS256)"]
        DB[("Neon PostgreSQL<br/>devlab_portal")]
        Redis[("Upstash Redis (devlab-redis)<br/>REDIS_KEY_PREFIX: dev:portal: / prod:portal:")]
    end

    subgraph Consumers["Deployed Ecosystem Apps"]
        FinAI["FinAI (fin-ai)<br/>Web :3001 | API :4001"]
        Studio["DevLab AI Studio (ai-studio)<br/>Web :3002 | API :4002 | GW :8002"]
    end

    Browser -->|HTTPS| Web
    Web -->|REST / GraphQL / WebSocket| API
    M2M -->|Validate Key| API
    API -->|Sign RS256| Secret
    API -->|Prisma 7| DB
    API -->|TLS + Key Prefix| Redis
    FinAI -.->|JWKS + SSO| API
    Studio -.->|JWKS + M2M Validate| API
    API -->|App Lifecycle Sync| Studio
```

---

## Key Features

- **Asymmetric RS256 OIDC/JWKS Authority:** Signs JWTs using a persistent 2048-bit RSA keypair (`JWT_PRIVATE_KEY` in GCP Secret Manager), derives `kid` from `jose.calculateJwkThumbprint`, and supports `JWT_PREVIOUS_PUBLIC_KEY` for zero-downtime key rotation.
- **Per-User App Access & Multi-Tenant RBAC:** Issues `apps`, `role`, `tenant_id`, and `email_verified` claims, with `EditMemberAccessModal` (`PATCH /api/v1/users/:id`) and shared `AppAccessChecklist`.
- **SHA-256 M2M API Keys & Redis Cache:** Issues `dlk_*` keys with scoped permissions, rate limits, and Redis-backed validation/revocation (`REDIS_KEY_PREFIX` isolates `dev:portal:` and `prod:portal:` on shared Upstash `devlab-redis`).
- **Dynamic App Branding (`AppAvatar`):** Probes `iconUrl` or `{originUrl}/favicon.ico` in the browser and falls back cleanly to colored monogram initials (`themeColor`).
- **Contextual Technical Explainers (`PortalInfoDialog`):** In-app documentation dialogs across Apps, IAM, Team, Audit, and Settings/JWKS.
- **Portal → AI Studio Sync:** Pushes registered app lifecycle changes to `AI_STUDIO_API_URL` via `apps-studio-sync.helper.ts`.

---

## Local Quickstart

### Prerequisites

- Node.js `>=22` and `pnpm@12.5.1`
- [Infisical CLI](https://infisical.com/docs/cli/overview) (`brew install infisical/get-cli/infisical && infisical login`) — repo is pre-linked via `.infisical.json`

```bash
# 1. Install dependencies and generate Prisma client
pnpm install

# 2. Authenticate with Infisical (one-time per machine; zero .env secrets on disk)
infisical login

# 3. Push schema & seed initial tenant/admin data
pnpm db:push
pnpm db:seed

# 4. Start services with live dev secrets from Infisical
pnpm dev:api  # Portal Control Plane API (:4000)
pnpm dev:web  # Portal Web Console (:3000)

# Or run with local .env files copied from .env.example:
pnpm dev

# 5. Typecheck and lint
pnpm check
```
