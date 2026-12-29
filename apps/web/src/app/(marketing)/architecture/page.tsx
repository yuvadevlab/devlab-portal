import type { Metadata } from "next";
import {
  buildCanonicalUrl,
  getBreadcrumbJsonLd,
  getTechArticleJsonLd,
  PORTAL_METADATA,
} from "@/lib/constants/seo.constants";
import { ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import {
  ArchitectureSection,
  WorkflowSection,
  MarketingFeatureGrid,
  MarketingDocsSection,
  CtaBannerSection,
  JsonLdScript,
} from "@/features/marketing";
import { MARKETING_DOCS_COPY } from "@/lib/ui-copy/marketing-docs";

/**
 * @file apps/web/src/app/(marketing)/architecture/page.tsx
 * @description Technical deep-dive into DevLab Portal RS256 OIDC authority and Redis kill-switch bus.
 * @module @devlab/portal-web/app/marketing/architecture
 */

const pageCopy = UI_COPY.MARKETING.PAGES.ARCHITECTURE;

export const metadata: Metadata = {
  title: pageCopy.META_TITLE,
  description: pageCopy.META_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.MARKETING_ARCHITECTURE),
  },
  openGraph: {
    title: pageCopy.META_TITLE,
    description: pageCopy.META_DESCRIPTION,
    url: buildCanonicalUrl(ROUTES.MARKETING_ARCHITECTURE),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default function ArchitecturePage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.ARCHITECTURE;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-page-top">
      <JsonLdScript
        data={[
          getBreadcrumbJsonLd([
            { name: crumbs.HOME, path: ROUTES.HOME },
            { name: crumbs.ARCHITECTURE, path: ROUTES.MARKETING_ARCHITECTURE },
          ]),
          getTechArticleJsonLd({
            headline: pageCopy.ARTICLE_HEADLINE,
            description: pageCopy.META_DESCRIPTION,
            path: ROUTES.MARKETING_ARCHITECTURE,
          }),
        ]}
      />
      <ArchitectureSection />
      <WorkflowSection />
      <MarketingFeatureGrid
        sectionTitle={pageCopy.SECTION_TITLE}
        sectionSubtitle={pageCopy.SECTION_SUB}
        items={pageCopy.ITEMS}
        cardHeadingAs="h3"
      />
      <MarketingDocsSection
        sectionTitle={MARKETING_DOCS_COPY.ARCHITECTURE.LIFECYCLE_TITLE}
        sectionSubtitle={MARKETING_DOCS_COPY.ARCHITECTURE.LIFECYCLE_SUB}
        table={MARKETING_DOCS_COPY.ARCHITECTURE.LIFECYCLE_TABLE}
      />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{ label: cta.PRIMARY_LABEL, href: ROUTES.MARKETING_DEVELOPERS }}
        secondaryAction={{ label: cta.SECONDARY_LABEL, href: ROUTES.MARKETING_ECOSYSTEM }}
      />
    </div>
  );
}
