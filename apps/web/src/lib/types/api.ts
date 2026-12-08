/**
 * @file apps/web/src/lib/types/api.ts
 * @description Type definitions and payloads for DevLab Portal API communication.
 * @module @devlab/portal-web/lib/types/api
 */

import type { AppStatus } from "@/lib/constants/enums";

/** DB-driven platform navigation menu item */
export interface NavigationItem {
  id: string;
  key: string;
  label: string;
  icon: string;
  order: number;
  isEnabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

/** Ecosystem registered application entity */
export interface RegisteredApp {
  id: string;
  appId: string;
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  themeColor?: string;
  originUrl: string;
  apiUrl?: string;
  callbackUrls: string[];
  healthUrl: string;
  environment: string;
  isActive: boolean;
  maintenanceNote?: string;
  tenantId?: string;
  workingDir?: string;
  devCommand?: string;
  buildCommand?: string;
  startCommand?: string;
  envVars?: Record<string, unknown>;
  dependsOn?: string[];
  latencyMs?: number;
  healthStatus?: AppStatus | string;
  createdAt: string;
  updatedAt: string;
}

/** Payload for registering an ecosystem application */
export interface CreateAppPayload {
  name: string;
  appId: string;
  slug?: string;
  description?: string;
  themeColor?: string;
  iconUrl?: string;
  maintenanceNote?: string;
  originUrl: string;
  apiUrl?: string;
  callbackUrls?: string[];
  healthUrl?: string;
  environment?: string;
  workingDir?: string;
  devCommand?: string;
  buildCommand?: string;
  startCommand?: string;
  envVars?: Record<string, unknown>;
  dependsOn?: string[];
}

/** Payload for updating application configuration */
export interface UpdateAppSettingsPayload {
  appId?: string;
  name?: string;
  slug?: string;
  description?: string;
  iconUrl?: string;
  themeColor?: string;
  originUrl?: string;
  apiUrl?: string;
  callbackUrls?: string[];
  healthUrl?: string;
  environment?: string;
  maintenanceNote?: string;
  workingDir?: string;
  devCommand?: string;
  buildCommand?: string;
  startCommand?: string;
  envVars?: Record<string, unknown>;
  dependsOn?: string[];
}

/** IAM API key entity */
export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  appId: string;
  scopes: string[];
  rateLimitRpm: number;
  expiresAt?: string;
  lastUsedAt?: string | null;
  isRevoked: boolean;
  createdAt: string;
}

/** Immutable security audit ledger log item */
export interface AuditLog {
  id: string;
  action: string;
  actorId: string;
  actor?: { id: string; email: string; name: string };
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

/** Organization team member user profile */
export interface UserMember {
  id: string;
  email: string;
  name: string;
  role: string;
  allowedApps?: string[];
  tenantId?: string;
  tenant?: {
    id: string;
    name: string;
    slug: string;
  };
  avatarUrl?: string;
  inviteUrl?: string;
  inviteToken?: string;
  isActive: boolean;
  createdAt: string;
}

/** OIDC JWKS public key specifications */
export interface JwksData {
  keys: Array<{
    kty: string;
    n: string;
    e: string;
    kid: string;
    use: string;
    alg: string;
  }>;
  pem?: string;
}

/** OpenID Connect discovery configuration */
export interface OpenIdConfig {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
}

/** Operational system telemetry and latency health diagnostics */
export interface SystemTelemetry {
  readonly status: string;
  readonly statusText: string;
  readonly apiPort: number | string;
  readonly apiLabel: string;
  readonly redisStatus: string;
  readonly isRedisHealthy: boolean;
  readonly isDbHealthy?: boolean;
  readonly dbLatencyMs?: number;
  readonly redisLatencyMs?: number;
  readonly latencyMs?: number;
  readonly totalApps?: number;
  readonly activeApps?: number;
  readonly activeUsers?: number;
  readonly uptimeSeconds?: number;
  readonly version: string;
  readonly environment: string;
  readonly environmentLabel: string;
  readonly docsUrl?: string;
  readonly docsLabel?: string;
}

/** Workspace tenant organization profile */
export interface Tenant {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly plan: string;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Payload for generating a new application API key */
export interface CreateApiKeyPayload {
  name: string;
  appId: string;
  scopes: string[];
  rateLimitRpm?: number;
  expiresAt?: string;
}

/** Payload for inviting or provisioning a user member */
export interface CreateUserPayload {
  email: string;
  name: string;
  role?: string;
  allowedApps?: string[];
}

/** Payload for updating a user member's role, app access, or status */
export interface UpdateUserPayload {
  name?: string;
  role?: string;
  allowedApps?: string[];
  isActive?: boolean;
}
