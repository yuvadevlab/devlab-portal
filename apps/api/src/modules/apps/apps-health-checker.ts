/**
 * @file apps/api/src/modules/apps/apps-health-checker.ts
 * @description Concurrently probes application health endpoints and returns latency and health status.
 * @module @devlab/portal-api/apps
 */

import { AppStatus, NodeEnv, UrlProtocol } from "../../common/constants/enums";
import { LOCAL_HOSTS } from "../../common/constants/defaults";
import { HEALTH_PROBE_CONFIG } from "../../common/constants/timings";

export interface AppHealthResult {
  latencyMs: number;
  healthStatus: AppStatus;
}

function isSafeHealthUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const isLocalDev = process.env.NODE_ENV !== NodeEnv.PRODUCTION;
    if (
      parsed.protocol !== UrlProtocol.HTTPS &&
      !(isLocalDev && parsed.protocol === UrlProtocol.HTTP)
    ) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    const isPrivateOrLocal =
      LOCAL_HOSTS.has(host) ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      host.startsWith("169.254.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith(".internal") ||
      host.endsWith(".local");
    if (isPrivateOrLocal && !isLocalDev) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Probes the HTTP health endpoint for a registered application.
 */
export async function probeAppHealth(app: {
  isActive: boolean;
  healthUrl?: string | null;
}): Promise<AppHealthResult> {
  if (!app.isActive) {
    return { latencyMs: 0, healthStatus: AppStatus.MAINTENANCE };
  }
  if (!app.healthUrl || !isSafeHealthUrl(app.healthUrl)) {
    return { latencyMs: 0, healthStatus: AppStatus.UNKNOWN };
  }

  const start = Date.now();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), HEALTH_PROBE_CONFIG.PROBE_TIMEOUT_MS);
    const response = await fetch(app.healthUrl, { signal: controller.signal });
    clearTimeout(timer);
    return {
      latencyMs: Date.now() - start,
      healthStatus: response.ok ? AppStatus.HEALTHY : AppStatus.DEGRADED,
    };
  } catch {
    return { latencyMs: -1, healthStatus: AppStatus.UNREACHABLE };
  }
}
