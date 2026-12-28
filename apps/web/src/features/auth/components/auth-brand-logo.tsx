"use client";

/**
 * @file apps/web/src/features/auth/components/auth-brand-logo.tsx
 * @description Centralized branding header with optional dynamic app icon and SSO target badge.
 * @module @devlab/portal-web/features/auth/components
 */

import React from "react";
import { Layers } from "lucide-react";
import { UI_COPY } from "@/lib/ui-copy";
import { AUTH_COPY } from "@/lib/ui-copy/auth";
import { Text } from "@devlab-portal/ui";

export interface AuthBrandLogoProps {
  /** Optional target application name being authorized for single sign-on */
  targetAppName?: string;
  /** Optional sanitized application icon URL from Portal app registry */
  iconUrl?: string | null;
  /** Whether to render the SSO target badge indicator */
  showSsoBadge?: boolean;
}

/**
 * Reusable authentication brand banner displaying system branding and dynamic SSO destination tags.
 */
export function AuthBrandLogo({
  targetAppName,
  iconUrl,
  showSsoBadge = false,
}: AuthBrandLogoProps): React.JSX.Element {
  return (
    <div className="dl-auth-brand-container">
      <div className="dl-auth-brand-header">
        <span className="dl-auth-brand-icon">
          {iconUrl ? (
            <img
              src={iconUrl}
              alt={targetAppName ?? UI_COPY.AUTH.BRAND}
              className="dl-auth-brand-img"
            />
          ) : (
            <Layers className="dl-auth-brand-svg" />
          )}
        </span>
        <span className="dl-auth-brand-text">{UI_COPY.AUTH.BRAND}</span>
      </div>
      {showSsoBadge && targetAppName && (
        <span className="dl-auth-sso-badge">
          {AUTH_COPY.LOGIN.SSO_BADGE_PREFIX} <Text as="strong">{targetAppName}</Text>
        </span>
      )}
    </div>
  );
}
