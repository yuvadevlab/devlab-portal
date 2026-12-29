import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import {
  buildCanonicalUrl,
  getBreadcrumbJsonLd,
  PORTAL_METADATA,
} from "@/lib/constants/seo.constants";
import { ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import {
  MarketingPageHeader,
  MarketingFeatureGrid,
  CtaBannerSection,
  JsonLdScript,
} from "@/features/marketing";

/**
 * @file apps/web/src/app/(marketing)/about/page.tsx
 * @description Background, engineering philosophy, and mission of the Yuva DevLab ecosystem.
 * @module @devlab/portal-web/app/marketing/about
 */

const pageCopy = UI_COPY.MARKETING.PAGES.ABOUT;

export const metadata: Metadata = {
  title: pageCopy.META_TITLE,
  description: pageCopy.META_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.MARKETING_ABOUT),
  },
  openGraph: {
    title: pageCopy.META_TITLE,
    description: pageCopy.META_DESCRIPTION,
    url: buildCanonicalUrl(ROUTES.MARKETING_ABOUT),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default function AboutPage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.ABOUT;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-page-top">
      <JsonLdScript
        data={getBreadcrumbJsonLd([
          { name: crumbs.HOME, path: ROUTES.HOME },
          { name: crumbs.ABOUT, path: ROUTES.MARKETING_ABOUT },
        ])}
      />
      <MarketingPageHeader
        badge={pageCopy.BADGE}
        badgeIcon={<Sparkles size={14} />}
        title={pageCopy.TITLE}
        subtitle={pageCopy.SUBTITLE}
      />
      <MarketingFeatureGrid items={pageCopy.ITEMS} cardHeadingAs="h2" />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{ label: cta.PRIMARY_LABEL, href: ROUTES.MARKETING_ECOSYSTEM }}
        secondaryAction={{ label: cta.SECONDARY_LABEL, href: ROUTES.MARKETING_DEVELOPERS }}
      />
    </div>
  );
}
