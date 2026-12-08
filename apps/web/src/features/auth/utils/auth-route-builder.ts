/**
 * @file apps/web/src/features/auth/utils/auth-route-builder.ts
 * @description Authentication route builders that preserve app handoff context.
 * @module @devlab/portal-web/features/auth/utils
 */

import { APP_ROUTES } from "@/lib/constants/routes";
import { AuthQueryParamKey } from "../types";

/**
 * Builds the forgot-password route with the current app handoff context.
 *
 * @param appId - Registered application identifier
 * @param redirectUrl - Destination to resume after authentication
 * @returns Local forgot-password URL
 */
export function buildForgotPasswordUrl(appId: string | undefined, redirectUrl: string): string {
  const params = new URLSearchParams();
  if (appId) params.set(AuthQueryParamKey.APP, appId);
  if (redirectUrl !== APP_ROUTES.HOME) {
    params.set(AuthQueryParamKey.REDIRECT, redirectUrl);
  }
  const query = params.toString();
  return `${APP_ROUTES.FORGOT_PASSWORD}${query ? `?${query}` : ""}`;
}
