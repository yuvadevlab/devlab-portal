"use client";

/**
 * @file apps/web/src/features/auth/components/reset-password-view.tsx
 * @description Interactive client view for setting account password with Suspense boundary and dynamic SSR branding.
 * @module @devlab/portal-web/features/auth
 */

import React, { Suspense } from "react";
import { buildBrandingCssVars, type AppBrandingPayload } from "@/lib/branding";
import { UI_COPY } from "@/lib/ui-copy";
import { ResetPasswordForm } from "./reset-password-form";

export interface ResetPasswordViewProps {
  initialBranding?: AppBrandingPayload | null;
}

/**
 * Top-level reset password view wrapping ResetPasswordForm in Suspense boundary for useSearchParams.
 */
export const ResetPasswordView: React.FC<ResetPasswordViewProps> = ({ initialBranding = null }) => {
  return (
    <div className="dl-auth-branded-root" style={buildBrandingCssVars(initialBranding)}>
      <Suspense
        fallback={
          <div className="dl-auth-fallback-wrap">
            <div className="dl-auth-fallback-text">{UI_COPY.AUTH.RESET_PASSWORD.LOADING}</div>
          </div>
        }
      >
        <ResetPasswordForm initialBranding={initialBranding} />
      </Suspense>
    </div>
  );
};
