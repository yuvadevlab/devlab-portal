/**
 * @file apps/web/src/lib/constants/features.ts
 * @description Centralized environment-driven feature flags for the DevLab Portal web application.
 * @module @devlab/portal-web/lib/constants/features
 */

/**
 * Environment-driven feature toggles.
 * Local-only capabilities (such as host process supervision, local path validation,
 * and IDE launching) are disabled by default for cloud deployments and can be
 * enabled explicitly via `NEXT_PUBLIC_ENABLE_LOCAL_SUPERVISOR=true`.
 */
export const FEATURE_FLAGS = {
  /**
   * Enables the Process Supervisor drawer, card supervisor button, IDE launcher,
   * supervisor status polling, and the "Process & Runtime" form sections.
   */
  ENABLE_LOCAL_SUPERVISOR: process.env.NEXT_PUBLIC_ENABLE_LOCAL_SUPERVISOR === "true",
} as const;
