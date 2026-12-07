# DevLab Portal Web Console (`apps/web`)

Next.js 15 App Router administrative console for managing Yuva DevLab tenants, registered applications, team access, M2M API keys, audit logs, and OIDC/JWKS settings.

- **Local Port:** `:3000`
- **Dev URL:** https://portal-dev-yuvadevlab.vercel.app
- **Prod URL:** https://portal-yuvadevlab.vercel.app
- **Root Docs:** [`../../README.md`](../../README.md) · [`../../docs/architecture.md`](../../docs/architecture.md) · [`../../docs/deployment.md`](../../docs/deployment.md)

## Features & Routes

- `/apps` — Register/configure ecosystem apps (`fin-ai`, `ai-studio`), toggle maintenance mode, and inspect `AppAvatar` (favicon probe + colored monogram initials fallback).
- `/team` — Invite members, manage roles (`super_admin`, `admin`, `developer`, `member`), and edit per-user `allowedApps` (`EditMemberAccessModal` + `AppAccessChecklist`).
- `/iam` — Issue and revoke `dlk_*` M2M API keys with scoped permissions and per-minute rate limits.
- `/audit` & `/settings` — Inspect audit events, OIDC discovery (`/.well-known/openid-configuration`), and active RS256 JWKS (`/.well-known/jwks.json`).
- Contextual `PortalInfoDialog` explainers across all console pages.

## Commands

```bash
pnpm --filter @devlab/portal-web dev
pnpm --filter @devlab/portal-web typecheck
pnpm --filter @devlab/portal-web lint
pnpm --filter @devlab/portal-web build
```
