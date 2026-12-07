"use client";

/**
 * @file apps/web/src/components/layout/app-avatar.tsx
 * @description Renders a registered application's favicon (or explicit image URL) only after verifying it loads, falling back to monogram initials.
 * @module @devlab/portal-web/components/layout
 */

import React, { useEffect, useMemo, useState } from "react";

export interface AppAvatarProps {
  /** Human-readable application name used for alt text and monogram initials */
  name: string;
  /** Application origin URL used to derive `/favicon.ico` when no explicit image URL is set */
  originUrl?: string | null;
  /** Optional explicit image URL (`https://...` or `/...`); legacy icon keys are ignored */
  iconUrl?: string | null;
  /** Optional theme accent color applied to `--app-color` */
  themeColor?: string | null;
  /** Outer wrapper class (e.g. `app-icon` or `ecosystem-icon-wrapper`) */
  className?: string;
}

const HTTP_URL_PATTERN = /^https?:\/\//i;

/**
 * Derives 1-2 uppercase monogram initials from an application display name.
 */
function getAppInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "AP";

  const words = trimmed.split(/[\s_-]+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  const single = words[0];
  const capitals = single.match(/[A-Z]/g);
  if (capitals && capitals.length >= 2) {
    return `${capitals[0]}${capitals[1]}`;
  }

  return single.slice(0, 2).toUpperCase();
}

/**
 * Resolves the best image candidate from an explicit image URL or `{originUrl}/favicon.ico`.
 */
function resolveFaviconCandidate(
  iconUrl?: string | null,
  originUrl?: string | null,
): string | null {
  const explicit = iconUrl?.trim();
  if (explicit && (HTTP_URL_PATTERN.test(explicit) || explicit.startsWith("/"))) {
    return explicit;
  }

  const origin = originUrl?.trim();
  if (!origin || !HTTP_URL_PATTERN.test(origin)) {
    return null;
  }

  try {
    return `${new URL(origin).origin}/favicon.ico`;
  } catch {
    return null;
  }
}

/**
 * Zero-config application avatar that shows monogram initials by default and swaps in the favicon only if it loads successfully.
 */
export function AppAvatar({
  name,
  originUrl,
  iconUrl,
  themeColor,
  className = "app-icon",
}: AppAvatarProps): React.JSX.Element {
  const candidateUrl = useMemo(
    () => resolveFaviconCandidate(iconUrl, originUrl),
    [iconUrl, originUrl],
  );
  const [verifiedUrl, setVerifiedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!candidateUrl || typeof window === "undefined") {
      return;
    }

    let cancelled = false;
    const probe = new window.Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth > 0) {
        setVerifiedUrl(candidateUrl);
      }
    };
    probe.onerror = () => {
      if (!cancelled) {
        setVerifiedUrl((prev) => (prev === candidateUrl ? null : prev));
      }
    };
    probe.src = candidateUrl;

    return () => {
      cancelled = true;
    };
  }, [candidateUrl]);

  const showImage = Boolean(candidateUrl) && verifiedUrl === candidateUrl;
  const initials = useMemo(() => getAppInitials(name), [name]);
  const accentStyle = themeColor?.trim()
    ? ({ "--app-color": themeColor.trim() } as React.CSSProperties)
    : undefined;

  return (
    <div className={className} style={accentStyle}>
      {showImage && candidateUrl ? (
        <img src={candidateUrl} alt={name} className="app-avatar-img" />
      ) : (
        <span className="app-avatar-initials" aria-hidden="true">
          {initials}
        </span>
      )}
    </div>
  );
}
