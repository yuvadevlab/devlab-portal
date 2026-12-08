/**
 * @file apps/api/src/common/constants/defaults.ts
 * @description Centralized default origins, Redis URL, domain allowlist patterns, and OIDC discovery metadata.
 * @module @devlab/portal-api/common/defaults
 */

/** Default local Redis connection URL */
export const DEFAULT_REDIS_URL = "redis://localhost:6379";

/** Default local service origins */
export const DEFAULT_ORIGIN = {
  PORTAL: "http://localhost:3000",
  API: "http://localhost:4000",
  STUDIO_API: "http://localhost:4002",
} as const;

/** Allowed preview deployment domain suffix and hostname */
export const ALLOWED_PREVIEW_DOMAIN = "yuvadevlab.vercel.app";
export const ALLOWED_PREVIEW_DOMAIN_SUFFIX = ".yuvadevlab.vercel.app";

/** Regex matching Yuva DevLab Vercel preview origins */
export const PREVIEW_ORIGIN_REGEX = /^https:\/\/[a-z0-9-]+-yuvadevlab\.vercel\.app$/;

/** Regex matching local HTTP origins */
export const LOCALHOST_ORIGIN_REGEX = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Local hostnames blocked from external health SSRF checks */
export const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);

/** Standard OIDC scope constants */
export const OIDC_SCOPES = {
  DEFAULT_STRING: "openid profile email",
  SUPPORTED: ["openid", "profile", "email"],
} as const;

/** OIDC discovery metadata defaults */
export const OIDC_DISCOVERY_DEFAULTS = {
  SUBJECT_TYPES_SUPPORTED: ["public"],
  TOKEN_ENDPOINT_AUTH_METHODS_SUPPORTED: ["client_secret_basic", "client_secret_post"],
  CLAIMS_SUPPORTED: [
    "sub",
    "iss",
    "aud",
    "exp",
    "iat",
    "email",
    "email_verified",
    "name",
    "role",
    "tenant_id",
    "apps",
  ],
} as const;
