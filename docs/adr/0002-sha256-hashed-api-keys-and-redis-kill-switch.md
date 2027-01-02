# ADR 0002: SHA-256 Hashed M2M API Keys & Namespaced Upstash Redis Cache

## Status

Accepted (Implemented & Deployed)

## Context

Downstream services such as **DevLab AI Studio** (`ai-studio`), **FinAI** (`fin-ai`), and **QuantAI** (`quant-ai`) require high-throughput programmatic M2M authentication (`dlk_*` keys). Storing plaintext keys in PostgreSQL poses leak risks, and compromised keys must be revocable immediately.

## Decision

1. **Irreversible SHA-256 Hashing:** M2M keys (`dlk_*`) are shown once on creation and stored as SHA-256 hashes (`keyHash`) with `scopes`, `rateLimitPerMin`, and `tenantId`.
2. **Upstash Redis Cache with `REDIS_KEY_PREFIX` Isolation:** Both `dev` and `prod` Portal APIs connect over TLS (`rediss://`) to Upstash `devlab-redis` (`ap-southeast-1`) using `REDIS_KEY_PREFIX` (`dev:portal:` vs `prod:portal:`) so all cached keys (`api_key:*`, `auth:reset:*`, `oauth:code:*`, `app:health:*`) and pub/sub channels (`app.state.changed`) are strictly isolated by environment.
3. **Instant Revocation:** Revoking a key deletes its prefixed Redis cache entry immediately and broadcasts state updates.

## Consequences

- **Security:** Database compromise does not expose usable M2M keys, and `dev` / `prod` Redis namespaces cannot collide.
- **Performance:** Validation hits regional Upstash Redis (`ap-southeast-1`) with a 300s TTL cache instead of querying Neon Postgres on every request.
