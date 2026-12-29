"use client";

/**
 * @file apps/web/src/features/marketing/components/PortalAccessButton.tsx
 * @description Auth-aware CTA button routing signed-in operators to /apps and guests to /login.
 * Checks the session cookie client-side so marketing pages remain statically cacheable.
 * @module @devlab/portal-web/features/marketing/components
 */

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@devlab-portal/ui";
import { ROUTES } from "@/lib/constants/routes";
import { isJwtExpired } from "@/lib/jwt";
import { UI_COPY } from "@/lib/ui-copy";

export interface PortalAccessButtonProps {
  signedOutLabel?: string;
  signedInLabel?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "ghost";
  arrowSize?: number;
}

const SESSION_COOKIE_NAME = "devlab_access_token";

function hasActiveSessionCookie(): boolean {
  if (typeof document === "undefined") {
    return false;
  }

  const cookieEntry = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));

  if (!cookieEntry) {
    return false;
  }

  const token = decodeURIComponent(cookieEntry.slice(SESSION_COOKIE_NAME.length + 1)).trim();
  return Boolean(token) && !isJwtExpired(token);
}

export const PortalAccessButton: React.FC<PortalAccessButtonProps> = ({
  signedOutLabel = UI_COPY.MARKETING.NAV.SIGN_IN,
  signedInLabel = UI_COPY.MARKETING.NAV.OPEN_CONSOLE,
  size = "lg",
  variant = "default",
  arrowSize = 15,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    setIsAuthenticated(hasActiveSessionCookie());
  }, []);

  const targetHref = isAuthenticated ? ROUTES.APPS : ROUTES.LOGIN;
  const label = isAuthenticated ? signedInLabel : signedOutLabel;

  return (
    <Link href={targetHref}>
      <Button variant={variant} size={size}>
        <span>{label}</span>
        <ArrowRight size={arrowSize} />
      </Button>
    </Link>
  );
};
