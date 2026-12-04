import type { CSSProperties } from "react";

export interface AppBrandingPayload {
  readonly appId: string;
  readonly slug: string;
  readonly name: string;
  readonly iconUrl: string | null;
  readonly themeColor: string | null;
  readonly primaryColor: string | null;
  readonly primaryForeground: string | null;
  readonly tenantName: string | null;
}

/** Builds scoped CSS custom properties from server-resolved application branding. */
export function buildBrandingCssVars(
  branding?: AppBrandingPayload | null,
): CSSProperties | undefined {
  if (!branding?.primaryColor) return undefined;
  return {
    "--primary": branding.primaryColor,
    "--ring": branding.primaryColor,
    ...(branding.primaryForeground ? { "--primary-foreground": branding.primaryForeground } : {}),
  } as CSSProperties;
}
