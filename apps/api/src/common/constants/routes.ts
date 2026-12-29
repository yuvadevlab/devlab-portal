/**
 * @file apps/api/src/common/constants/routes.ts
 * @description Dynamic URL builders and server-driven route constants.
 * @module @devlab/portal-api/common/routes
 */

import { DEFAULT_ORIGIN } from "./defaults";
import { QueryParamKey, QueryParamValue } from "./enums";

export const PORTAL_ROUTES = {
  RESET_PASSWORD_PATH: process.env.PORTAL_RESET_PASSWORD_PATH || "/reset-password",
} as const;

/**
 * Canonical controller and endpoint route constants for DevLab Portal API.
 */
export const API_CONTROLLER_ROUTES = {
  AUTH: {
    LOGIN: "auth/login",
    REGISTER: "auth/register",
    FORGOT_PASSWORD: "auth/forgot-password",
    RESET_PASSWORD: "auth/reset-password",
    ME: "auth/me",
    OAUTH_AUTHORIZE: "oauth/authorize",
    OAUTH_TOKEN: "oauth/token",
  },
  HEALTH: {
    PATHS: ["health", "api/v1/health"] as string[],
  },
  PLATFORM: {
    BASE: "api/v1/platform",
    APP_STATUS: "apps/:appId/status",
    STATUS_BY_APP: "status/:appId",
    APP_BRANDING: "apps/:appId/branding",
    NAVIGATION: "navigation",
    TENANTS: "tenants",
    TELEMETRY: "telemetry",
  },
  API_KEYS: {
    BASE: "api/v1/api-keys",
    BY_ID: ":id",
    VALIDATE: "validate",
  },
  AUDIT: {
    BASE: "api/v1/audit-logs",
  },
  USERS: {
    BASE: "api/v1/users",
    BY_ID: ":id",
  },
  APPS: {
    BASE: "api/v1/apps",
    BY_ID: ":id",
    STATUS_BY_ID: ":id/status",
  },
  ACCESS_REQUESTS: {
    BASE: "api/v1/access-requests",
    BY_ID: ":id",
  },
  SUPERVISOR: {
    BASE: "api/v1/supervisor",
    STATUS: "status",
    STATUS_BY_ID: "status/:id",
    DEPENDENCIES_BY_ID: "dependencies/:id",
    REGISTER: "register",
    BY_ID: ":id",
    START_BY_ID: "start/:id",
    BUILD_BY_ID: "build/:id",
    OPEN_IDE_BY_ID: "open-ide/:id",
    VALIDATE_PATH: "validate-path",
    STOP_BY_ID: "stop/:id",
    RESTART_BY_ID: "restart/:id",
    LOGS_BY_ID: "logs/:id",
    PORTS: "ports",
  },
} as const;

/**
 * Canonical OIDC and RFC 7517 Discovery endpoints for DevLab Portal API.
 */
export const OIDC_ROUTES = {
  WELL_KNOWN_PREFIX: ".well-known",
  JWKS: "/.well-known/jwks.json",
  JWKS_ENDPOINT: "jwks.json",
  OPENID_CONFIGURATION: "/.well-known/openid-configuration",
  OPENID_CONFIG_ENDPOINT: "openid-configuration",
  PUBLIC_PEM: "/.well-known/public.pem",
  PUBLIC_PEM_ENDPOINT: "public.pem",
  AUTHORIZE_PATH: "/oauth/authorize",
  TOKEN_PATH: "/oauth/token",
} as const;

export interface ResetPasswordUrlOptions {
  token: string;
  welcome?: boolean;
  origin?: string;
}

/**
 * Builds a dynamic, fully qualified password recovery or member onboarding URL.
 */
export function buildResetPasswordUrl(options: ResetPasswordUrlOptions): string {
  const portalOrigin = options.origin || process.env.PORTAL_ORIGIN || DEFAULT_ORIGIN.PORTAL;
  const path = process.env.PORTAL_RESET_PASSWORD_PATH || PORTAL_ROUTES.RESET_PASSWORD_PATH;
  const url = new URL(path, portalOrigin);
  url.searchParams.set(QueryParamKey.TOKEN, options.token);
  if (options.welcome) {
    url.searchParams.set(QueryParamKey.WELCOME, QueryParamValue.TRUE);
  }
  return url.toString();
}
