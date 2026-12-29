import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import {
  buildCanonicalUrl,
  getBreadcrumbJsonLd,
  getTechArticleJsonLd,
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
 * @file apps/web/src/app/(marketing)/security/page.tsx
 * @description Public security, cryptography, audit logging, and tenant isolation overview.
 * @module @devlab/portal-web/app/marketing/security
 */

const pageCopy = UI_COPY.MARKETING.PAGES.SECURITY;

export const metadata: Metadata = {
  title: pageCopy.META_TITLE,
  description: pageCopy.META_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.MARKETING_SECURITY),
  },
  openGraph: {
    title: pageCopy.META_TITLE,
    description: pageCopy.META_DESCRIPTION,
    url: buildCanonicalUrl(ROUTES.MARKETING_SECURITY),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default function SecurityPage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.SECURITY;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-page-top">
      <JsonLdScript
        data={[
          getBreadcrumbJsonLd([
            { name: crumbs.HOME, path: ROUTES.HOME },
            { name: crumbs.SECURITY, path: ROUTES.MARKETING_SECURITY },
          ]),
          getTechArticleJsonLd({
            headline: pageCopy.ARTICLE_HEADLINE,
            description: pageCopy.META_DESCRIPTION,
            path: ROUTES.MARKETING_SECURITY,
          }),
        ]}
      />
      <MarketingPageHeader
        badge={pageCopy.BADGE}
        badgeIcon={<ShieldCheck size={14} />}
        title={pageCopy.TITLE}
        subtitle={pageCopy.SUBTITLE}
      />
      <MarketingFeatureGrid items={pageCopy.ITEMS} cardHeadingAs="h2" />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{ label: cta.PRIMARY_LABEL, href: ROUTES.MARKETING_ARCHITECTURE }}
        secondaryAction={{ label: cta.SECONDARY_LABEL, href: ROUTES.MARKETING_DEVELOPERS }}
      />
    </div>
  );
}
