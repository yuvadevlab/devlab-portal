/**
 * @file apps/api/src/common/constants/messages.ts
 * @description Centralized API error and response message constants.
 * @module @devlab/portal-api/common/messages
 */

export const COMMON_ERRORS = {
  USER_ID_REQUIRED: "Authenticated user identifier is required",
  INSUFFICIENT_ROLE_PERMISSIONS: "Insufficient role permissions",
} as const;

export const AUTH_ERRORS = {
  MISSING_BEARER_TOKEN: "Missing or invalid authorization token",
  USER_SESSION_REQUIRED: "A user session token is required for this endpoint",
  INVALID_OR_EXPIRED_TOKEN: "Invalid or expired authorization token",
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCOUNT_DEACTIVATED: "Account has been deactivated",
  EMAIL_ALREADY_REGISTERED: "An account with this email already exists",
  PASSWORD_RESET_UNAVAILABLE: "Password reset temporarily unavailable (Redis offline)",
  INVALID_OR_EXPIRED_RESET_TOKEN: "Invalid or expired reset token",
} as const;

export const OAUTH_ERRORS = {
  UNSUPPORTED_RESPONSE_TYPE: "Unsupported response_type; only 'code' is supported",
  PKCE_REQUIRED: "PKCE code_challenge is required",
  INVALID_CODE_CHALLENGE_METHOD: "code_challenge_method must be S256",
  INVALID_CLIENT_ID: "Unknown or inactive client_id",
  INVALID_REDIRECT_URI: "Invalid redirect_uri for this application",
  AUTHORIZE_UNAVAILABLE: "OAuth authorization temporarily unavailable (Redis offline)",
  USER_NOT_FOUND_OR_INACTIVE: "User not found or inactive",
  APP_ACCESS_DENIED: "You do not have access to this application",
  UNSUPPORTED_GRANT_TYPE: "Unsupported grant_type",
  CODE_REQUIRED: "Authorization code is required",
  TOKEN_EXCHANGE_UNAVAILABLE: "OAuth token exchange temporarily unavailable (Redis offline)",
  CODE_EXPIRED_OR_INVALID: "Authorization code expired or invalid",
  CLIENT_ID_MISMATCH: "client_id does not match authorization code",
  REDIRECT_URI_MISMATCH: "redirect_uri mismatch",
  INVALID_CLIENT_SECRET: "Invalid client_secret",
  CODE_VERIFIER_REQUIRED: "PKCE code_verifier is required",
  INVALID_CODE_VERIFIER: "Invalid PKCE code_verifier",
  CLIENT_CREDENTIALS_REQUIRED: "client_id and client_secret are required",
  INVALID_CLIENT_CREDENTIALS: "Invalid client credentials",
} as const;

export const API_KEY_ERRORS = {
  INVALID_API_KEY: "Invalid API key",
  API_KEY_NOT_FOUND: "API key not found",
  API_KEY_REVOKED: "API key has been revoked",
  API_KEY_EXPIRED: "API key has expired",
  MALFORMED_API_KEY: "Malformed API key format",
  TENANT_ACCESS_DENIED: "You do not have access to this tenant's API keys",
} as const;

export const USER_ERRORS = {
  USER_NOT_FOUND: "User not found",
  EMAIL_EXISTS: "A user with this email already exists",
  TENANT_MISMATCH: "Cannot manage users outside your tenant",
} as const;

export const APP_ERRORS = {
  APP_NOT_FOUND: "Application not found",
  APP_EXISTS: "An application with this ID already exists",
  TENANT_ACCESS_DENIED: "You do not have access to this application",
} as const;

export const SUPERVISOR_ERRORS = {
  LOCAL_ONLY: "Supervisor is only enabled in local development",
  INVALID_LOG_SUBSCRIPTION: "Invalid log subscription request",
} as const;
