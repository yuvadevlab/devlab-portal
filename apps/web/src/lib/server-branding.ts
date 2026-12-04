/**
 * @file apps/web/src/lib/server-branding.ts
 * @description Server-side dynamic branding lookup from Portal's registered app catalog.
 * @module @devlab/portal-web/lib/server-branding
 */

import { API_BASE_URL } from "./api-client";
import type { AppBrandingPayload } from "./branding";
import { AuthQueryParamKey } from "./constants/enums";

export type AuthSearchParams = Promise<Record<string, string | string[] | undefined>>;

const BRANDING_TIMEOUT_MS = 250;
const BRANDING_REVALIDATE_SECONDS = 300;

/**
 * Fetches sanitized dynamic branding for an app from Portal API on SSR.
 * Fails open to null within 250ms so authentication availability is never blocked.
 */
export async function resolveServerAppBranding(
  appParam?: string | null,
): Promise<AppBrandingPayload | null> {
  const normalized = appParam?.trim();
  if (!normalized) return null;

  try {
    const base = API_BASE_URL.replace(/\/+$/, "");
    const res = await fetch(
      `${base}/api/v1/platform/apps/${encodeURIComponent(normalized)}/branding`,
      {
        signal: AbortSignal.timeout(BRANDING_TIMEOUT_MS),
        next: { revalidate: BRANDING_REVALIDATE_SECONDS },
      },
    );
    if (!res.ok) return null;

    const json = (await res.json()) as { data?: AppBrandingPayload } | AppBrandingPayload;
    const payload =
      json && typeof json === "object" && "data" in json && json.data
        ? json.data
        : (json as AppBrandingPayload);
    return payload?.appId ? payload : null;
  } catch {
    return null;
  }
}

/**
 * Extracts the app/brand query parameter from Next.js SSR searchParams and
 * resolves dynamic branding from the Portal catalog.
 */
export async function resolveServerAppBrandingFromSearchParams(
  searchParams?: AuthSearchParams,
): Promise<AppBrandingPayload | null> {
  if (!searchParams) return null;
  const params = await searchParams;
  const candidate =
    params[AuthQueryParamKey.APP] ??
    params[AuthQueryParamKey.APP_ID] ??
    params[AuthQueryParamKey.BRAND];
  const appParam = Array.isArray(candidate) ? candidate[0] : candidate;
  return resolveServerAppBranding(appParam);
}
