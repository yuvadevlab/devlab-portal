/**
 * @file apps/web/src/features/marketing/components/CtaBannerSection.tsx
 * @description Context-aware call-to-action banner driving visitors to the logical next step.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button, Text, UIHeading } from "@devlab-portal/ui";
import { ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import { PortalAccessButton } from "./PortalAccessButton";

export interface CtaBannerAction {
  label: string;
  href: string;
  authAware?: boolean;
  signedInLabel?: string;
}

export interface CtaBannerSectionProps {
  title?: string;
  subtitle?: string;
  primaryAction?: CtaBannerAction;
  secondaryAction?: CtaBannerAction;
}

export const CtaBannerSection: React.FC<CtaBannerSectionProps> = ({
  title = UI_COPY.MARKETING.CTA_BANNER.TITLE,
  subtitle = UI_COPY.MARKETING.CTA_BANNER.SUBTITLE,
  primaryAction = {
    label: UI_COPY.MARKETING.CTA_BANNER.ACTION_PRIMARY,
    href: ROUTES.LOGIN,
    authAware: true,
    signedInLabel: UI_COPY.MARKETING.NAV.OPEN_CONSOLE,
  },
  secondaryAction = {
    label: UI_COPY.MARKETING.CTA_BANNER.ACTION_SECONDARY,
    href: ROUTES.MARKETING_ARCHITECTURE,
  },
}) => {
  return (
    <section className="portal-mkt-container">
      <div className="portal-mkt-cta-card">
        <UIHeading as="h2" className="portal-mkt-section-title portal-mkt-cta-title">
          {title}
        </UIHeading>
        <Text className="portal-mkt-section-sub portal-mkt-cta-sub">{subtitle}</Text>

        <div className="portal-mkt-hero-actions portal-mkt-cta-actions">
          {primaryAction.authAware ? (
            <PortalAccessButton
              signedOutLabel={primaryAction.label}
              signedInLabel={primaryAction.signedInLabel}
              size="lg"
              variant="default"
            />
          ) : (
            <Link href={primaryAction.href}>
              <Button variant="default" size="lg">
                <span>{primaryAction.label}</span>
                <ArrowRight size={15} />
              </Button>
            </Link>
          )}

          {secondaryAction && (
            <Link href={secondaryAction.href}>
              <Button variant="outline" size="lg">
                <span>{secondaryAction.label}</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};
