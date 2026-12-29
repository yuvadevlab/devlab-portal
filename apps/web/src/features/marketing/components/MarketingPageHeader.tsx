/**
 * @file apps/web/src/features/marketing/components/MarketingPageHeader.tsx
 * @description Reusable hero header block for public marketing and documentation spoke pages.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";
import { Text, UIHeading } from "@devlab-portal/ui";

export interface MarketingPageHeaderProps {
  badge?: string;
  badgeIcon?: React.ReactNode;
  title: string;
  subtitle: string;
  headingAs?: "h1" | "h2";
}

export const MarketingPageHeader: React.FC<MarketingPageHeaderProps> = ({
  badge,
  badgeIcon,
  title,
  subtitle,
  headingAs = "h1",
}) => (
  <section className="portal-mkt-container">
    <div className="portal-mkt-section-header portal-mkt-section-header--compact">
      {badge && (
        <div className="portal-mkt-badge-pill">
          {badgeIcon}
          <span>{badge}</span>
        </div>
      )}
      <UIHeading as={headingAs} className="portal-mkt-section-title">
        {title}
      </UIHeading>
      <Text className="portal-mkt-section-sub">{subtitle}</Text>
    </div>
  </section>
);
