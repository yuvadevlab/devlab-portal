/**
 * @file apps/web/src/features/auth/utils/auth-redirect.ts
 * @description Tenant-aware validation and handoff for authenticated app redirects.
 * @module @devlab/portal-web/features/auth/utils
 */

import { api } from "@/lib/api-client";
import { APP_ROUTES, EXTERNAL_ROUTES, REDIRECT_ORIGIN_ALLOWLIST } from "@/lib/constants/routes";
import { AuthToastType, AuthQueryParamKey } from "../types";
import { setPendingAuthToast } from "./auth-toast";
import { AUTH_COPY } from "@/lib/ui-copy/auth";

const TRUSTED_ECOSYSTEM_ORIGINS: ReadonlySet<string> = new Set(
  [
    EXTERNAL_ROUTES.FIN_AI,
    EXTERNAL_ROUTES.AI_STUDIO,
    EXTERNAL_ROUTES.ORCHESTR_AI,
    EXTERNAL_ROUTES.DEVLAB_GUARD,
    EXTERNAL_ROUTES.DEVLAB_LOGS,
    EXTERNAL_ROUTES.INCIDENT_AI,
    EXTERNAL_ROUTES.PORTAL,
  ].flatMap((rawUrl) => {
    try {
      return [new URL(rawUrl).origin];
    } catch {
      return [];
    }
  }),
);

function isAllowedRedirectOrigin(parsed: URL, registeredOrigins: readonly string[]): boolean {
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
  if (parsed.origin === window.location.origin) return true;
  if (TRUSTED_ECOSYSTEM_ORIGINS.has(parsed.origin)) return true;
  if (parsed.protocol === "http:") {
    return REDIRECT_ORIGIN_ALLOWLIST.LOCAL_HOSTS.includes(parsed.hostname.toLowerCase());
  }
  return registeredOrigins.includes(parsed.origin);
}

function failRedirect(): void {
  setPendingAuthToast({
    type: AuthToastType.ERROR,
    title: AUTH_COPY.TOAST.SSO_REDIRECT_FAILED_TITLE,
    description: AUTH_COPY.TOAST.SSO_REDIRECT_FAILED_DESC,
  });
  window.location.href = APP_ROUTES.HOME;
}

/**
 * Validates external handoffs against the registered app in the signed-in user's tenant.
 *
 * @param destinationUrl - Target route or external origin
 * @param token - Authenticated JWT access token
 */
export function redirectToDestination(destinationUrl: string, token: string): void {
  void (async () => {
    try {
      const url = new URL(destinationUrl, window.location.origin);
      if (isAllowedRedirectOrigin(url, [])) {
        url.searchParams.set(AuthQueryParamKey.TOKEN, token);
        window.location.href = url.toString();
        return;
      }

      const loginParams = new URLSearchParams(window.location.search);
      const appId =
        loginParams.get(AuthQueryParamKey.APP) || loginParams.get(AuthQueryParamKey.BRAND);
      if (!appId) {
        failRedirect();
        return;
      }

      const app = await api.getApp(appId, token);
      if (!app.isActive) {
        failRedirect();
        return;
      }

      const registeredOrigins = [app.originUrl, ...app.callbackUrls].map(
        (registeredUrl) => new URL(registeredUrl).origin,
      );
      if (!isAllowedRedirectOrigin(url, registeredOrigins)) {
        failRedirect();
        return;
      }

      url.searchParams.set(AuthQueryParamKey.TOKEN, token);
      window.location.href = url.toString();
    } catch {
      failRedirect();
    }
  })();
}
