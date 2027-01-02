"use client";

/**
 * @file apps/web/src/features/auth/components/auth-brand-logo.tsx
 * @description Centralized branding header with optional dynamic app icon and SSO target badge.
 * @module @devlab/portal-web/features/auth/components
 */

import React, { useEffect, useMemo, useState } from "react";
import { Layers } from "lucide-react";
import { UI_COPY } from "@/lib/ui-copy";
import { AUTH_COPY } from "@/lib/ui-copy/auth";
import { Text } from "@devlab-portal/ui";

export interface AuthBrandLogoProps {
  /** Optional target application name being authorized for single sign-on */
  targetAppName?: string;
  /** Optional application origin URL used to resolve `{originUrl}/favicon.ico` */
  originUrl?: string | null;
  /** Whether to render the SSO target badge indicator */
  showSsoBadge?: boolean;
}

function resolveFaviconUrl(originUrl?: string | null): string | null {
  const origin = originUrl?.trim();
  if (!origin || !/^https?:\/\//i.test(origin)) return null;
  try {
    return `${new URL(origin).origin}/favicon.ico`;
  } catch {
    return null;
  }
}

/**
 * Reusable authentication brand banner displaying system branding and dynamic SSO destination tags.
 */
export function AuthBrandLogo({
  targetAppName,
  originUrl,
  showSsoBadge = false,
}: AuthBrandLogoProps): React.JSX.Element {
  const faviconCandidate = useMemo(() => resolveFaviconUrl(originUrl), [originUrl]);
  const [verifiedFavicon, setVerifiedFavicon] = useState<string | null>(null);

  useEffect(() => {
    if (!faviconCandidate || typeof window === "undefined") {
      return;
    }
    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth > 0) {
        setVerifiedFavicon(faviconCandidate);
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setVerifiedFavicon(null);
      }
    };
    probe.src = faviconCandidate;
    return () => {
      cancelled = true;
    };
  }, [faviconCandidate]);

  const activeFavicon = faviconCandidate ? verifiedFavicon : null;

  return (
    <div className="dl-auth-brand-container">
      <div className="dl-auth-brand-header">
        <span className="dl-auth-brand-icon">
          {activeFavicon ? (
            <img
              src={activeFavicon}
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
