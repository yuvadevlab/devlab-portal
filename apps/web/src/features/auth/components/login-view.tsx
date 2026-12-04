"use client";

/**
 * @file apps/web/src/features/auth/components/login-view.tsx
 * @description Interactive client view for portal sign-in with Suspense boundary and dynamic SSR branding.
 * @module @devlab/portal-web/features/auth
 */

import React, { Suspense } from "react";
import { buildBrandingCssVars, type AppBrandingPayload } from "@/lib/branding";
import { UI_COPY } from "@/lib/ui-copy";
import { LoginForm } from "./login-form";

export interface LoginViewProps {
  initialBranding?: AppBrandingPayload | null;
}

/**
 * Top-level login client view wrapping LoginForm in Suspense boundary for useSearchParams hydration.
 */
export const LoginView: React.FC<LoginViewProps> = ({ initialBranding = null }) => {
  return (
    <div className="dl-auth-branded-root" style={buildBrandingCssVars(initialBranding)}>
      <Suspense
        fallback={
          <div className="dl-auth-fallback-wrap">
            <div className="dl-auth-fallback-text">{UI_COPY.AUTH.RESET_PASSWORD.LOADING}</div>
          </div>
        }
      >
        <LoginForm initialBranding={initialBranding} />
      </Suspense>
    </div>
  );
};
