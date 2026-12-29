import type { Metadata } from "next";
import { ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import {
  PORTAL_METADATA,
  buildCanonicalUrl,
  getOrganizationJsonLd,
  getWebSiteJsonLd,
  getSoftwareApplicationJsonLd,
} from "@/lib/constants/seo.constants";
import {
  HeroSection,
  EcosystemFleetSection,
  ArchitectureSection,
  WorkflowSection,
  FaqSection,
  CtaBannerSection,
  JsonLdScript,
} from "@/features/marketing";

/**
 * @file apps/web/src/app/(marketing)/page.tsx
 * @description Public marketing and capability landing page for DevLab Portal.
 * Redirects authenticated operators to /apps, while serving rich indexable SEO content to visitors and search engines.
 * @module @devlab/portal-web/app/marketing
 */

export const metadata: Metadata = {
  title: PORTAL_METADATA.TITLE,
  description: PORTAL_METADATA.DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl("/"),
  },
  openGraph: {
    title: PORTAL_METADATA.OG_TITLE,
    description: PORTAL_METADATA.OG_DESCRIPTION,
    url: buildCanonicalUrl("/"),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [
      {
        url: PORTAL_METADATA.OG_IMAGE,
        width: 1200,
        height: 630,
        alt: PORTAL_METADATA.TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PORTAL_METADATA.OG_TITLE,
    description: PORTAL_METADATA.OG_DESCRIPTION,
    images: [PORTAL_METADATA.OG_IMAGE],
  },
};

export default function MarketingHomePage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.HOME;
  const organizationJsonLd = getOrganizationJsonLd();
  const webSiteJsonLd = getWebSiteJsonLd();
  const softwareJsonLd = getSoftwareApplicationJsonLd();

  return (
    <>
      <JsonLdScript data={[organizationJsonLd, webSiteJsonLd, softwareJsonLd]} />
      <HeroSection />
      <EcosystemFleetSection />
      <ArchitectureSection />
      <WorkflowSection />
      <FaqSection />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{
          label: cta.PRIMARY_LABEL,
          signedInLabel: cta.PRIMARY_SIGNED_IN_LABEL,
          href: ROUTES.LOGIN,
          authAware: true,
        }}
        secondaryAction={{
          label: cta.SECONDARY_LABEL,
          href: ROUTES.MARKETING_ARCHITECTURE,
        }}
      />
    </>
  );
}
