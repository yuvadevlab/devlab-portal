/**
 * @file apps/api/src/common/constants/enums.ts
 * @description Centralized domain enums adhering to Zero Hardcoded Strings invariant.
 * @module @devlab/portal-api/common/enums
 */

/** Organization RBAC roles */
/** Application access authorization scopes */
export enum AppAccessScope {
  ALL = "*",
}

/** Organization RBAC roles */
export enum UserRole {
  SUPER_ADMIN = "super_admin",
  ADMIN = "admin",
  DEVELOPER = "developer",
  OPERATOR = "operator",
  READ_ONLY = "read_only",
  MEMBER = "member",
}

/** Standard audit event types recorded in immutable ledger */
export enum AuditAction {
  APP_REGISTERED = "APP_REGISTERED",
  APP_UPDATED = "APP_UPDATED",
  APP_ACTIVATED = "APP_ACTIVATED",
  APP_DEACTIVATED = "APP_DEACTIVATED",
  API_KEY_CREATED = "API_KEY_CREATED",
  API_KEY_REVOKED = "API_KEY_REVOKED",
  USER_INVITED = "USER_INVITED",
  USER_UPDATED = "USER_UPDATED",
  USER_DELETED = "USER_DELETED",
  STATUS_UPDATED = "STATUS_UPDATED",
  ACCESS_REQUEST_UPDATED = "ACCESS_REQUEST_UPDATED",
}

/** Target entity types for audit trail tracking */
export enum AuditTargetType {
  APP = "registered_app",
  API_KEY = "api_key",
  USER = "user",
  TENANT = "tenant",
  ACCESS_REQUEST = "access_request",
}

/** Early-access request moderation status */
export enum AccessRequestStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

/** Runtime environment scope for registered applications */
export enum AppEnvironment {
  LOCAL_DEV = "local_dev",
  STAGING = "staging",
  PRODUCTION = "production",
}

/** Operational health status of an ecosystem microservice */
export enum AppStatus {
  HEALTHY = "healthy",
  DEGRADED = "degraded",
  UNREACHABLE = "unreachable",
  MAINTENANCE = "maintenance",
  STARTING = "starting",
  UNKNOWN = "unknown",
}

/** Canonical Redis key prefixes */
export enum RedisKeyPrefix {
  AUTH_RESET = "auth:reset:",
  OAUTH_CODE = "oauth:code:",
  API_KEY = "api_key:",
  APP_HEALTH = "app:health:",
}

/** Redis Pub/Sub channel names */
export enum RedisChannel {
  APP_STATE_CHANGED = "app.state.changed",
  TENANT_EVENTS = "tenant.events",
}

/** Tenant domain event names */
export enum TenantEvent {
  CREATED = "tenant.created",
}

/** GraphQL subscription topic names */
export enum GraphqlTopic {
  APP_STATUS_CHANGED = "appStatusChanged",
}

/** OAuth 2.0 response types */
export enum OAuthResponseType {
  CODE = "code",
  TOKEN = "token",
}

/** OAuth 2.0 PKCE code challenge methods */
export enum PkceChallengeMethod {
  S256 = "S256",
  PLAIN = "plain",
}

/** OAuth 2.0 grant types */
export enum OAuthGrantType {
  AUTHORIZATION_CODE = "authorization_code",
  CLIENT_CREDENTIALS = "client_credentials",
}

/** Internal JWT token classification types */
export enum JwtTokenType {
  USER_SESSION = "user_session",
  CLIENT_CREDENTIALS = "client_credentials",
}

/** HTTP Authorization schemes */
export enum AuthScheme {
  BEARER = "Bearer",
}

/** JWT signing algorithms */
export enum JwtAlgorithm {
  RS256 = "RS256",
}

/** Token and credential prefixes */
export enum TokenPrefix {
  OAUTH_CODE = "dlc_",
  API_KEY = "dlk_",
}

/** WebSocket gateway paths */
export enum SocketPath {
  EVENTS = "/events",
  SUPERVISOR_EVENTS = "/supervisor-events",
}

/** Local process supervisor WebSocket events */
export enum SupervisorSocketEvent {
  SUPERVISOR_STATE = "supervisor:state",
  PROCESS_STATE = "process:state",
  PROCESS_LOG = "process:log",
  SUPERVISOR_LOG = "supervisor:log",
  SUBSCRIBE_LOGS = "subscribe:logs",
  UNSUBSCRIBE_LOGS = "unsubscribe:logs",
  PROCESS_ROOM_PREFIX = "process:",
}

/** Standard HTTP methods */
export enum HttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  DELETE = "DELETE",
  OPTIONS = "OPTIONS",
}

/** Standard HTTP header names */
export enum HttpHeader {
  CONTENT_TYPE = "Content-Type",
  AUTHORIZATION = "Authorization",
  AUTHORIZATION_LOWER = "authorization",
  CACHE_CONTROL = "Cache-Control",
  X_CORRELATION_ID = "x-correlation-id",
  X_REQUEST_ID = "x-request-id",
  X_TENANT_ID = "x-tenant-id",
  X_WORKSPACE_ID = "x-workspace-id",
  TRACEPARENT = "traceparent",
}

/** Standard HTTP Content-Type media values */
export enum ContentType {
  APPLICATION_JSON = "application/json",
  TEXT_PLAIN = "text/plain",
}

/** Canonical URL query parameter keys */
export enum QueryParamKey {
  TOKEN = "token",
  WELCOME = "welcome",
  CODE = "code",
  STATE = "state",
}

/** Canonical URL query parameter values */
export enum QueryParamValue {
  TRUE = "true",
  ONE = "1",
}

/** Standard Node environment names */
export enum NodeEnv {
  DEVELOPMENT = "development",
  STAGING = "staging",
  PRODUCTION = "production",
  TEST = "test",
}

/** NestJS execution context types */
export enum NestContextType {
  HTTP = "http",
}

/** URL protocol schemes */
export enum UrlProtocol {
  HTTP = "http:",
  HTTPS = "https:",
  REDISS = "rediss://",
}

/** Database probe status values */
export enum DatabaseProbeStatus {
  CONNECTED = "connected",
  UNREACHABLE = "unreachable",
}

/** Health check response status values */
export enum HealthCheckStatus {
  OK = "ok",
  DEGRADED = "degraded",
}

/** Redis client connection states */
export enum RedisClientStatus {
  READY = "ready",
  CONNECTING = "connecting",
}
