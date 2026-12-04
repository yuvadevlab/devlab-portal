/**
 * @file apps/web/src/app/(auth)/reset-password/page.tsx
 * @description Server component entry point for setting account password.
 * Adheres strictly to the pure SSR page wrapper invariant.
 * @module @devlab/portal-web/app/(auth)/reset-password
 */

import React from "react";
import type { Metadata } from "next";
import { ResetPasswordView } from "@/features/auth";
import {
  resolveServerAppBrandingFromSearchParams,
  type AuthSearchParams,
} from "@/lib/server-branding";
import { UI_COPY } from "@/lib/ui-copy";

export const metadata: Metadata = {
  title: UI_COPY.AUTH.RESET_PASSWORD.TITLE,
  description: UI_COPY.AUTH.RESET_PASSWORD.DESCRIPTION,
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams?: AuthSearchParams;
}): Promise<React.JSX.Element> {
  const initialBranding = await resolveServerAppBrandingFromSearchParams(searchParams);
  return <ResetPasswordView initialBranding={initialBranding} />;
}
