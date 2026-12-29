/**
 * @file apps/web/src/lib/ui-copy/marketing-pages.ts
 * @description Centralized UI copy for DevLab Portal marketing spoke pages and footer links.
 * @module @devlab/portal-web/ui-copy/marketing-pages
 */

import { MARKETING_FOOTER_LINKS } from "./marketing-footer";

export interface MarketingFeatureItem {
  id: string;
  title: string;
  description: string;
  badge?: string;
  tags?: readonly string[];
  iconName:
    | "KeyRound"
    | "Zap"
    | "ShieldCheck"
    | "Activity"
    | "Lock"
    | "Layers"
    | "Code2"
    | "Terminal"
    | "Cpu"
    | "Users"
    | "FileText"
    | "Compass"
    | "Shield"
    | "Code";
}

export const MARKETING_PAGES_COPY = {
  BREADCRUMB: {
    HOME: "Home",
    ARCHITECTURE: "Architecture",
    DEVELOPERS: "Developers",
    SECURITY: "Security",
    ECOSYSTEM: "Ecosystem",
    ABOUT: "About",
  },
  ARCHITECTURE: {
    META_TITLE: "Security Architecture & OIDC Specifications | DevLab Portal",
    META_DESCRIPTION:
      "Comprehensive guide to DevLab Portal's RS256 asymmetric cryptographic tokens, JWKS discovery, and sub-millisecond Redis revocation.",
    ARTICLE_HEADLINE: "Security Architecture & OIDC Specifications",
    SECTION_TITLE: "Cryptographic Protocol Specifications",
    SECTION_SUB:
      "Deterministic standards guaranteeing zero-trust validation across micro-frontends without shared secrets.",
    ITEMS: [
      {
        id: "oidc-jwks",
        iconName: "KeyRound",
        title: "OIDC & JWKS Authority",
        description:
          "Public JSON Web Key Sets are exposed at /.well-known/jwks.json with 24-hour cache headers and automatic KID rotation. OpenID discovery metadata is published at /.well-known/openid-configuration.",
      },
      {
        id: "revocation",
        iconName: "Zap",
        title: "Sub-Millisecond Revocation",
        description:
          "When an operator flags a compromise or triggers a kill-switch, a broadcast across Redis PUB/SUB instantly purges the token across all edge clusters in under 1ms.",
      },
      {
        id: "rbac",
        iconName: "ShieldCheck",
        title: "Multi-Tenant RBAC",
        description:
          "Tenant separation is strictly enforced at database and middleware levels, preventing privilege escalation between workspace boundaries.",
      },
      {
        id: "health-checks",
        iconName: "Activity",
        title: "Dual Health Checks",
        description:
          "Every service exposes shallow /health and /api/v1/health probes with zero database calls by default, plus ?deep=true to actively verify Postgres and Redis reachability.",
      },
      {
        id: "key-hashing",
        iconName: "Lock",
        title: "Prefixed API Key Hashing",
        description:
          "Production keys use dl_live_ and sandbox keys use dl_test_. Plaintext secrets are shown once at creation; only salted SHA-256 checksums are persisted.",
      },
      {
        id: "supervisor",
        iconName: "Layers",
        title: "Process Supervisor Integration",
        description:
          "Registered apps declare callback URLs, allowed origins, health endpoints, and local supervisor commands for unified start, stop, restart, and log streaming.",
      },
    ] as readonly MarketingFeatureItem[],
  },
  DEVELOPERS: {
    META_TITLE: "Developer Integration & API Specifications | DevLab Portal",
    META_DESCRIPTION:
      "Quickstart guides, SDK documentation, and endpoint references for integrating with DevLab Portal identity and token authority.",
    ARTICLE_HEADLINE: "Developer Integration & API Specifications",
    BADGE: "Developer Ecosystem",
    TITLE: "Developer Integration & SDK Architecture",
    SUBTITLE:
      "Integrate downstream apps, AI agent swarms, and background workers with single sign-on and token validation.",
    ITEMS: [
      {
        id: "auth-client",
        iconName: "Code2",
        badge: "NPM Package",
        title: "@yuva-devlab/auth-client",
        description:
          "High-performance universal client library for Node.js, Next.js, and edge workers with automatic token refresh.",
        tags: ["TypeScript", "Edge Compatible"],
      },
      {
        id: "api-keys",
        iconName: "Terminal",
        badge: "Prefixed Keys",
        title: "Cryptographic API Keys",
        description:
          "Scoped machine-to-machine tokens with deterministic prefixes (dl_live_ and dl_test_) and sha256 checksums.",
        tags: ["Scoped Permissions", "Instant Revocation"],
      },
      {
        id: "sso",
        iconName: "Cpu",
        badge: "Micro-Frontend",
        title: "Unified Single Sign-On",
        description:
          "Cross-application session propagation via standard HTTP-only secure cookie exchanges and OIDC redirects.",
        tags: ["Zero Session Desync", "Sub-Domain SSO"],
      },
      {
        id: "auth-server",
        iconName: "ShieldCheck",
        badge: "Server SDK",
        title: "@yuva-devlab/auth-server",
        description:
          "Verify RS256 bearer tokens in Node.js APIs and workers against cached JWKS keys without database lookups or shared secrets.",
        tags: ["Local JWKS Cache", "Tenant Claims"],
      },
      {
        id: "discovery",
        iconName: "KeyRound",
        badge: "Discovery",
        title: "Standard OIDC Endpoints",
        description:
          "Read public signing keys at /.well-known/jwks.json and issuer metadata at /.well-known/openid-configuration for automated client setup.",
        tags: ["RS256", "KID Rotation"],
      },
      {
        id: "operations",
        iconName: "Activity",
        badge: "Operations",
        title: "Health Probes & Errors",
        description:
          "Expose /health and /api/v1/health with shallow default checks and ?deep=true dependency probing. Expired or revoked tokens trigger prompt re-authentication.",
        tags: ["Shallow / Deep", "Graceful 401"],
      },
    ] as readonly MarketingFeatureItem[],
  },
  SECURITY: {
    META_TITLE: "Security & Governance | DevLab Portal",
    META_DESCRIPTION:
      "Cryptographic guarantees, RS256 JWKS verification, sub-millisecond Redis revocation, immutable audit logs, and tenant isolation in DevLab Portal.",
    ARTICLE_HEADLINE: "Security & Governance Guarantees",
    BADGE: "Zero-Trust Security",
    TITLE: "Security, Cryptography & Governance",
    SUBTITLE:
      "Every identity decision, key lifecycle event, and revocation broadcast in the DevLab ecosystem is anchored by asymmetric cryptography and strict tenant boundaries.",
    ITEMS: [
      {
        id: "rs256",
        iconName: "KeyRound",
        title: "Asymmetric RS256 Signing",
        description:
          "Private signing keys never leave the Portal authority. Downstream apps validate tokens using public keys published at /.well-known/jwks.json with zero shared symmetric secrets.",
      },
      {
        id: "kill-switch",
        iconName: "Zap",
        title: "Sub-Millisecond Kill-Switch",
        description:
          "Revoked API keys, sessions, and memberships propagate over Redis Pub/Sub so compromised credentials are rejected immediately without restarting services.",
      },
      {
        id: "hashed-keys",
        iconName: "Lock",
        title: "Hashed API Key Storage",
        description:
          "Prefixed API keys (dl_live_ / dl_test_) are revealed exactly once upon creation. Only salted SHA-256 digests are persisted in PostgreSQL.",
      },
      {
        id: "tenant-isolation",
        iconName: "Users",
        title: "Multi-Tenant Isolation",
        description:
          "Organization boundaries and role-based access control (RBAC) are enforced at both middleware and database layers to prevent cross-tenant privilege escalation.",
      },
      {
        id: "audit-ledger",
        iconName: "FileText",
        title: "Immutable Audit Ledger",
        description:
          "Administrative actions, role changes, API key creations, and revocations are recorded in an append-only audit trail for operator visibility and compliance.",
      },
      {
        id: "allowlists",
        iconName: "ShieldCheck",
        title: "Redirect & Origin Allowlists",
        description:
          "SSO callbacks validate target origins against registered app allowlists to block open-redirect attacks and unauthorized token handoffs.",
      },
    ] as readonly MarketingFeatureItem[],
  },
  ABOUT: {
    META_TITLE: "About Yuva DevLab & Engineering Standards | DevLab Portal",
    META_DESCRIPTION:
      "Learn about Yuva DevLab's vision for autonomous AI agents, zero-trust micro-frontend architectures, and developer sovereignty.",
    BADGE: "Yuva DevLab",
    TITLE: "Engineering the Autonomous AI Frontier",
    SUBTITLE:
      "A cohesive suite of specialized micro-frontend platforms built on zero-trust identity, strict modularity, and sub-millisecond coordination.",
    ITEMS: [
      {
        id: "autonomous",
        iconName: "Compass",
        title: "Autonomous Ecosystem",
        description:
          "From autonomous financial planning in FinAI to agent swarm orchestration in OrchestrAI, each service does one thing exceptionally well while sharing identity and tokens.",
      },
      {
        id: "zero-trust",
        iconName: "Shield",
        title: "Zero-Trust by Design",
        description:
          "No shared database secrets. Every micro-frontend cryptographically validates incoming bearer tokens against the Portal's public JWKS keyset.",
      },
      {
        id: "platform-native",
        iconName: "Code",
        title: "Platform-Native Web Standards",
        description:
          "Constructed with pure CSS cascade layers, semantic modular components, strict line-count budgets, and accessible markup.",
      },
    ] as readonly MarketingFeatureItem[],
  },
  FOOTER_LINKS: MARKETING_FOOTER_LINKS,
} as const;
