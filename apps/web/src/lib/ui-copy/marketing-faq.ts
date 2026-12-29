/**
 * @file apps/web/src/lib/ui-copy/marketing-faq.ts
 * @description Centralized FAQ question-and-answer pairs for DevLab Portal public marketing pages.
 * @module @devlab/portal-web/ui-copy/marketing-faq
 */

export interface FaqItem {
  question: string;
  answer: string;
}

export const MARKETING_FAQS: readonly FaqItem[] = [
  {
    question: "What is DevLab Portal?",
    answer:
      "DevLab Portal is the centralized identity provider, cryptographic API key lifecycle authority, and governance control plane for the entire DevLab multi-repo ecosystem, including FinAI, OrchestrAI, DevLab Guard, DevLab Logs, and IncidentAI.",
  },
  {
    question: "How does the Sub-Millisecond Redis Kill-Switch work?",
    answer:
      "When an API key, tenant membership, or user session is revoked, the portal emits an instant 'app.state.changed' event across a distributed Redis Pub/Sub bus. All connected microservices and edge workers reject revoked credentials in less than 1 millisecond without requiring process restarts.",
  },
  {
    question: "How does Single Sign-On (SSO) work across DevLab applications?",
    answer:
      "DevLab Portal acts as an OpenID Connect (OIDC) authority issuing RS256 signed JWTs. Micro-frontend applications verify tokens cryptographically via the portal's public JWKS endpoint (/.well-known/jwks.json), enabling seamless session handoff across web and API domains.",
  },
  {
    question: "Is DevLab Portal multi-tenant?",
    answer:
      "Yes. The platform provides complete tenant isolation with fine-grained role-based access control (super_admin, admin, developer, operator, read_only, member), team invitations, and tenant-scoped quota enforcement.",
  },
  {
    question: "How do developers generate API keys?",
    answer:
      "Authenticated developers can self-serve cryptographically secure, prefixed API keys (dl_live_... for production, dl_test_... for sandboxes). Secret values are displayed exactly once with SHA-256 salted hashes stored in PostgreSQL.",
  },
  {
    question: "How do downstream apps verify tokens without calling Portal on every request?",
    answer:
      "Services fetch and cache Portal's public signing keys from /.well-known/jwks.json using standard HTTP caching headers. JWT signatures, issuer, audience, and expiration are verified locally in memory with zero round-trip latency.",
  },
  {
    question: "How do dual health checks (/health vs ?deep=true) work?",
    answer:
      "Every service exposes /health and /api/v1/health. By default, shallow checks return immediately with zero database or network calls to minimize container wake-up costs. Passing ?deep=true actively probes downstream dependencies such as PostgreSQL and Redis, returning status degraded if any dependency is unreachable.",
  },
  {
    question: "How do I connect a new micro-frontend or API service to DevLab Portal?",
    answer:
      "Register the application in the Portal console with its allowed callback URLs, origins, and health probe endpoints, then install @yuva-devlab/auth-client (browser/Next.js) or @yuva-devlab/auth-server (API/worker) and pass your Portal URL explicitly via app configuration.",
  },
  {
    question: "Can I browse public documentation and landing pages while signed in?",
    answer:
      "Yes. Public marketing and documentation routes remain directly accessible whether you are signed in or signed out. Authenticated operators see an Open Console action in the header and hero to jump straight to /apps.",
  },
] as const;
