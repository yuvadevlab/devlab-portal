import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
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
  MarketingDocsSection,
  CtaBannerSection,
  JsonLdScript,
} from "@/features/marketing";
import { MARKETING_DOCS_COPY } from "@/lib/ui-copy/marketing-docs";

/**
 * @file apps/web/src/app/(marketing)/developers/page.tsx
 * @description Developer integration documentation, SDK guides, and endpoint references.
 * @module @devlab/portal-web/app/marketing/developers
 */

const pageCopy = UI_COPY.MARKETING.PAGES.DEVELOPERS;

export const metadata: Metadata = {
  title: pageCopy.META_TITLE,
  description: pageCopy.META_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.MARKETING_DEVELOPERS),
  },
  openGraph: {
    title: pageCopy.META_TITLE,
    description: pageCopy.META_DESCRIPTION,
    url: buildCanonicalUrl(ROUTES.MARKETING_DEVELOPERS),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default function DevelopersPage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.DEVELOPERS;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-page-top">
      <JsonLdScript
        data={[
          getBreadcrumbJsonLd([
            { name: crumbs.HOME, path: ROUTES.HOME },
            { name: crumbs.DEVELOPERS, path: ROUTES.MARKETING_DEVELOPERS },
          ]),
          getTechArticleJsonLd({
            headline: pageCopy.ARTICLE_HEADLINE,
            description: pageCopy.META_DESCRIPTION,
            path: ROUTES.MARKETING_DEVELOPERS,
          }),
        ]}
      />
      <MarketingPageHeader
        badge={pageCopy.BADGE}
        badgeIcon={<Sparkles size={14} />}
        title={pageCopy.TITLE}
        subtitle={pageCopy.SUBTITLE}
      />
      <MarketingFeatureGrid items={pageCopy.ITEMS} cardHeadingAs="h2" />
      <MarketingDocsSection
        sectionTitle={MARKETING_DOCS_COPY.DEVELOPERS.QUICKSTART_TITLE}
        sectionSubtitle={MARKETING_DOCS_COPY.DEVELOPERS.QUICKSTART_SUB}
        snippets={MARKETING_DOCS_COPY.DEVELOPERS.SNIPPETS}
      />
      <MarketingDocsSection
        sectionTitle={MARKETING_DOCS_COPY.DEVELOPERS.TROUBLESHOOTING_TITLE}
        sectionSubtitle={MARKETING_DOCS_COPY.DEVELOPERS.TROUBLESHOOTING_SUB}
        table={MARKETING_DOCS_COPY.DEVELOPERS.TROUBLESHOOTING_TABLE}
      />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{
          label: cta.PRIMARY_LABEL,
          signedInLabel: cta.PRIMARY_SIGNED_IN_LABEL,
          href: ROUTES.LOGIN,
          authAware: true,
        }}
        secondaryAction={{ label: cta.SECONDARY_LABEL, href: ROUTES.MARKETING_SECURITY }}
      />
    </div>
  );
}
