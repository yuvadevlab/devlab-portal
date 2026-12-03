/**
 * @file apps/web/src/app/(auth)/forgot-password/page.tsx
 * @description Pure SSR Server Component route for password recovery.
 * @module @devlab/portal-web/app/(auth)/forgot-password
 */

import React from "react";
import type { Metadata } from "next";
import { ForgotPasswordView } from "@/features/auth";
import {
  resolveServerAppBrandingFromSearchParams,
  type AuthSearchParams,
} from "@/lib/server-branding";
import { UI_COPY } from "@/lib/ui-copy";

export const metadata: Metadata = {
  title: UI_COPY.AUTH.FORGOT_PASSWORD.TITLE,
  description: UI_COPY.AUTH.FORGOT_PASSWORD.DESCRIPTION,
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams?: AuthSearchParams;
}): Promise<React.JSX.Element> {
  const initialBranding = await resolveServerAppBrandingFromSearchParams(searchParams);
  return <ForgotPasswordView initialBranding={initialBranding} />;
}
