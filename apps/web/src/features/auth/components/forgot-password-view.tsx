"use client";

/**
 * @file apps/web/src/features/auth/components/forgot-password-view.tsx
 * @description Interactive client view for portal password recovery with Suspense boundary and dynamic SSR branding.
 * @module @devlab/portal-web/features/auth
 */

import React, { Suspense } from "react";
import { buildBrandingCssVars, type AppBrandingPayload } from "@/lib/branding";
import { UI_COPY } from "@/lib/ui-copy";
import { ForgotPasswordForm } from "./forgot-password-form";

export interface ForgotPasswordViewProps {
  initialBranding?: AppBrandingPayload | null;
}

/**
 * Top-level forgot-password view wrapping ForgotPasswordForm in Suspense boundary for useSearchParams.
 */
export const ForgotPasswordView: React.FC<ForgotPasswordViewProps> = ({
  initialBranding = null,
}) => {
  return (
    <div className="dl-auth-branded-root" style={buildBrandingCssVars(initialBranding)}>
      <Suspense
        fallback={
          <div className="dl-auth-fallback-wrap">
            <div className="dl-auth-fallback-text">{UI_COPY.AUTH.RESET_PASSWORD.LOADING}</div>
          </div>
        }
      >
        <ForgotPasswordForm initialBranding={initialBranding} />
      </Suspense>
    </div>
  );
};
