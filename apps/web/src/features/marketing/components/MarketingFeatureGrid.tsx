/**
 * @file apps/web/src/features/marketing/components/MarketingFeatureGrid.tsx
 * @description Reusable 3-column semantic feature/specification grid for marketing and docs pages.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";
import {
  KeyRound,
  Zap,
  ShieldCheck,
  Activity,
  Lock,
  Layers,
  Code2,
  Terminal,
  Cpu,
  Users,
  FileText,
  Compass,
  Shield,
  Code,
  type LucideIcon,
} from "lucide-react";
import { Text, UIHeading } from "@devlab-portal/ui";
import type { MarketingFeatureItem } from "@/lib/ui-copy/marketing-pages";

const FEATURE_ICON_MAP: Record<MarketingFeatureItem["iconName"], LucideIcon> = {
  KeyRound,
  Zap,
  ShieldCheck,
  Activity,
  Lock,
  Layers,
  Code2,
  Terminal,
  Cpu,
  Users,
  FileText,
  Compass,
  Shield,
  Code,
};

export interface MarketingFeatureGridProps {
  sectionTitle?: string;
  sectionSubtitle?: string;
  items: readonly MarketingFeatureItem[];
  cardHeadingAs?: "h2" | "h3";
}

export const MarketingFeatureGrid: React.FC<MarketingFeatureGridProps> = ({
  sectionTitle,
  sectionSubtitle,
  items,
  cardHeadingAs = "h2",
}) => (
  <section className="portal-mkt-section portal-mkt-section--bordered">
    <div className="portal-mkt-container">
      {(sectionTitle || sectionSubtitle) && (
        <div className="portal-mkt-section-header">
          {sectionTitle && (
            <UIHeading as="h2" className="portal-mkt-section-title">
              {sectionTitle}
            </UIHeading>
          )}
          {sectionSubtitle && <Text className="portal-mkt-section-sub">{sectionSubtitle}</Text>}
        </div>
      )}

      <div className="portal-mkt-grid-3">
        {items.map((item) => {
          const Icon = FEATURE_ICON_MAP[item.iconName] || Layers;
          return (
            <article key={item.id} className="portal-mkt-card">
              <div className="portal-mkt-card-header">
                <div className="portal-mkt-card-icon">
                  <Icon size={20} />
                </div>
                {item.badge && <span className="portal-mkt-brand-badge">{item.badge}</span>}
              </div>
              <UIHeading as={cardHeadingAs} className="portal-mkt-card-title">
                {item.title}
              </UIHeading>
              <Text className="portal-mkt-card-desc">{item.description}</Text>
              {item.tags && item.tags.length > 0 && (
                <div className="portal-mkt-card-tags">
                  {item.tags.map((tag) => (
                    <span key={tag} className="portal-mkt-card-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  </section>
);
