/**
 * @file apps/web/src/lib/ui-copy/info.ts
 * @description Plain-language explanations for technical Portal concepts, metrics, and controls.
 * @module @devlab/portal-web/ui-copy/info
 */

export interface PortalInfoSection {
  readonly heading: string;
  readonly detail: string;
}

export interface PortalInfoContent {
  readonly triggerLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly items: readonly PortalInfoSection[];
}

export const INFO_COPY = {
  GOT_IT: "Got it",
  APPS: {
    triggerLabel: "How Ecosystem Apps, Metrics & Kill-Switch work",
    title: "Ecosystem Apps & Telemetry Guide",
    subtitle: "Plain-language guide to app metrics, health probes, and the kill-switch.",
    items: [
      {
        heading: "How the Top Metric Cards Are Calculated",
        detail:
          "Total Apps counts all registered services. Active Services (e.g. 7/7) shows active apps responding 'healthy'. Suspended counts apps paused by the kill-switch. Avg Latency is the mean round-trip health-check response time in milliseconds (ms).",
      },
      {
        heading: "Registered Apps & Single Registry Sync",
        detail:
          "Apps registered or updated in Portal automatically sync to DevLab AI Studio so you never have to register an app twice.",
      },
      {
        heading: "Kill-Switch (Active / Inactive)",
        detail:
          "Toggling the kill-switch broadcasts a Redis Pub/Sub event that immediately disables access to that app across the ecosystem and shows a maintenance screen without redeploying.",
      },
      {
        heading: "Local Supervisor",
        detail:
          "When running locally, the Process Supervisor lets you start, stop, and stream logs for each app directly from Portal.",
      },
    ],
  },
  IAM: {
    triggerLabel: "How M2M API Keys, Scopes, Metrics & RPM limits work",
    title: "IAM & M2M API Keys Guide",
    subtitle: "Understand machine-to-machine keys, rate limits, scopes, and key metrics.",
    items: [
      {
        heading: "What is an M2M API Key (dlk_*)?",
        detail:
          "Machine-to-Machine (M2M) keys let backend services (such as FinAI API calling AI Studio Gateway) authenticate without a user login. Raw keys are shown once at creation and stored as SHA-256 hashes.",
      },
      {
        heading: "Scopes & App Binding",
        detail:
          "Each key is bound to a registered app and granted scopes (e.g., 'read', 'write', or '*' for full access). Downstream services reject keys not scoped for that app.",
      },
      {
        heading: "RPM (Requests Per Minute)",
        detail:
          "RPM sets the maximum API requests allowed per minute for that key (default 600 RPM), protecting backend services from traffic spikes or runaway loops.",
      },
      {
        heading: "How the IAM Metric Cards Are Calculated",
        detail:
          "Active Keys counts non-revoked keys; Revoked Keys counts disabled keys; Assigned Scopes counts unique permission scopes in use; Active Rotation counts keys that have been used at least once (lastUsedAt).",
      },
    ],
  },
  TEAM: {
    triggerLabel: "How Team Roles, Tenants & App Access work",
    title: "Team RBAC & App Access Guide",
    subtitle: "How roles, tenant isolation, and per-app permissions protect your workspace.",
    items: [
      {
        heading: "Role Hierarchy (super_admin to member)",
        detail:
          "super_admin and admin manage organization settings, apps, and keys across the workspace. developer and operator manage app resources; read_only and member have view-only access.",
      },
      {
        heading: "Allowed Apps (Per-User Entitlement)",
        detail:
          "Click 'Apps' on any member row to grant or revoke access to specific apps (e.g., FinAI only, or '*' for all apps). Users without access to an app see a clear 403 Access Restricted screen.",
      },
      {
        heading: "Tenant Isolation",
        detail:
          "Users and apps belong to a tenant organization. Non-admin members can only view resources inside their own tenant and their assigned apps.",
      },
    ],
  },
  AUDIT: {
    triggerLabel: "How the Immutable Audit Ledger & Metrics work",
    title: "Audit Ledger Guide",
    subtitle: "How security events are recorded and how the summary metrics are calculated.",
    items: [
      {
        heading: "How the Audit Metric Cards Are Calculated",
        detail:
          "Recorded Events is the total ledger count. Critical Events counts kill-switch activations, deactivations, and key revocations. Today's Events counts actions since midnight; Unique Actors counts distinct users/services.",
      },
      {
        heading: "Inspecting & Exporting Events",
        detail:
          "Click any row to inspect its full JSON metadata payload, or click 'Export Ledger' to download filtered events as JSON for compliance reviews.",
      },
    ],
  },
  SETTINGS: {
    triggerLabel: "How Portal Cryptography, OIDC & Cluster Telemetry work",
    title: "Cryptography, OIDC & Cluster Guide",
    subtitle: "Plain-language overview of how Portal signs tokens and monitors cluster health.",
    items: [
      {
        heading: "Single Sign-On (OIDC + RS256)",
        detail:
          "Portal acts as the central identity broker. It signs login tokens using a private RS256 key, and every ecosystem app verifies those tokens locally using the public JWKS endpoint.",
      },
      {
        heading: "Real-Time Telemetry & Pub/Sub",
        detail:
          "Portal measures Redis and PostgreSQL response times in milliseconds and uses Redis Pub/Sub to push kill-switch state changes across all running services.",
      },
    ],
  },
  SETTINGS_KEYS: {
    triggerLabel: "What JWKS, RS256, Public Key (PEM) & OIDC mean",
    title: "JWKS, RS256 & Public Key Guide",
    subtitle: "How cryptographic token verification works across ecosystem apps.",
    items: [
      {
        heading: "RS256 & Asymmetric Keys",
        detail:
          "RS256 uses a key pair: Portal keeps a secret private key to sign JWT tokens, and publishes the matching Public Key (PEM / JWK) so consumer apps can verify tokens without ever seeing the secret.",
      },
      {
        heading: "JWKS Endpoint & Key ID (kid)",
        detail:
          "JWKS (JSON Web Key Set) is the standard URL consumer APIs fetch once and cache in memory. The 'kid' tag identifies which key signed a token, enabling zero-hop (<1ms) offline verification and safe key rotation.",
      },
      {
        heading: "OIDC Issuer & Token Lifetime",
        detail:
          "The Issuer URL proves tokens came from your Portal server. Token Lifetime defines how long a user session stays valid before requiring re-authentication.",
      },
    ],
  },
  SETTINGS_TELEMETRY: {
    triggerLabel: "What Pub/Sub, the big latency number, and the bar graph mean",
    title: "Pub/Sub & Latency Graph Guide",
    subtitle:
      "What the big latency number, 32-bar graph, Redis/DB metrics, and Cluster status mean.",
    items: [
      {
        heading: "Big Latency Number (ms)",
        detail:
          "The large millisecond number is the live end-to-end propagation / health round-trip time measured by Portal right now. Lower values (e.g., 1–10 ms) mean near-instant event delivery.",
      },
      {
        heading: "32-Bar Benchmark Graph",
        detail:
          "Each vertical bar represents a recent latency sample across the 30-second sampling window, letting you spot sudden spikes or jitter at a glance.",
      },
      {
        heading: "Redis, DB & P99 Metrics",
        detail:
          "Median reflects typical Redis cache/Pub-Sub speed; DB Latency measures PostgreSQL query speed; P99 shows the 99th-percentile worst-case latency across recent requests.",
      },
      {
        heading: "Pub/Sub & Cluster Connection",
        detail:
          "Pub/Sub is the real-time message bus (backed by Redis) that broadcasts kill-switch toggles to all connected apps, while Cluster Transport shows the active API port and Redis connection status.",
      },
    ],
  },
} as const;
