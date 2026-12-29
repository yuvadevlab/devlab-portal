/**
 * @file apps/web/src/lib/ui-copy/marketing-docs.ts
 * @description Centralized quickstart snippets, discovery endpoints, and troubleshooting copy
 * for DevLab Portal /developers and /architecture documentation pages.
 * @module @devlab/portal-web/ui-copy/marketing-docs
 */

import type {
  DocCodeSnippet,
  DocTableRow,
} from "@/features/marketing/components/MarketingDocsSection";

export const MARKETING_DOCS_COPY = {
  DEVELOPERS: {
    QUICKSTART_TITLE: "Integration Quickstart",
    QUICKSTART_SUB:
      "Wire RS256 JWKS verification and SSO handoff into any Next.js frontend or Node.js API service without reading process.env inside shared packages.",
    SNIPPETS: [
      {
        id: "install",
        title: "1. Install Identity Packages",
        description:
          "Use @yuva-devlab/auth-client in web frontends and @yuva-devlab/auth-server in backend APIs or workers.",
        code: `pnpm add @yuva-devlab/auth-client @yuva-devlab/auth-server`,
      },
      {
        id: "jwks",
        title: "2. Fetch Public Signing Keys (JWKS)",
        description:
          "Verify RS256 bearer tokens locally in memory using Portal's public keyset with standard HTTP caching.",
        code: `GET /.well-known/jwks.json
GET /.well-known/openid-configuration`,
      },
      {
        id: "health",
        title: "3. Expose Dual Health Probes",
        description:
          "Default shallow checks avoid database wake-up calls; append ?deep=true to actively probe PostgreSQL and Redis.",
        code: `GET /health            # shallow: { status: "ok", checks: { db: "skipped" } }
GET /api/v1/health?deep=true  # deep: verifies Postgres & Redis reachability`,
      },
    ] as readonly DocCodeSnippet[],
    TROUBLESHOOTING_TITLE: "Common Auth & Integration Responses",
    TROUBLESHOOTING_SUB:
      "Reference codes for diagnosing SSO redirects, token expiration, and revocation events.",
    TROUBLESHOOTING_TABLE: {
      headers: ["Signal / Code", "Meaning", "Recommended Action"] as const,
      rows: [
        {
          key: "401-expired",
          col1: "401 / session_expired",
          col2: "JWT exp claim elapsed or key rotated out of active cache.",
          col3: "Purge local session and redirect to Portal /login with prompt=login.",
        },
        {
          key: "revoked",
          col1: "app.state.changed",
          col2: "API key or user membership revoked over Redis Pub/Sub.",
          col3: "Immediately reject the credential in <1ms and force re-authentication.",
        },
        {
          key: "403-tenant",
          col1: "403 Forbidden",
          col2: "Caller role or tenant boundary does not permit the resource.",
          col3: "Verify assigned RBAC role and target tenant claim in JWT payload.",
        },
        {
          key: "429-throttle",
          col1: "429 Too Many Requests",
          col2: "Public endpoint rate limit exceeded (e.g. login or access request).",
          col3: "Wait for the throttle window to reset before retrying.",
        },
      ] as readonly DocTableRow[],
    },
  },
  ARCHITECTURE: {
    LIFECYCLE_TITLE: "Token Issuance & Kill-Switch Reference",
    LIFECYCLE_SUB:
      "End-to-end protocol lifecycle from operator sign-in to sub-millisecond revocation across connected services.",
    LIFECYCLE_TABLE: {
      headers: ["Stage", "Component", "Guarantee"] as const,
      rows: [
        {
          key: "issue",
          col1: "01 · Issue",
          col2: "DevLab Portal Auth Authority",
          col3: "Signs short-lived JWTs with RS256 private key that never leaves Portal.",
        },
        {
          key: "verify",
          col1: "02 · Verify",
          col2: "Spoke Apps & APIs",
          col3: "Validates signatures locally via cached /.well-known/jwks.json keys.",
        },
        {
          key: "revoke",
          col1: "03 · Revoke",
          col2: "Redis Pub/Sub Bus",
          col3: "Broadcasts app.state.changed events to evict compromised credentials in <1ms.",
        },
        {
          key: "audit",
          col1: "04 · Audit",
          col2: "PostgreSQL Ledger",
          col3: "Records append-only audit entries with actor attribution and metadata.",
        },
      ] as readonly DocTableRow[],
    },
  },
} as const;
