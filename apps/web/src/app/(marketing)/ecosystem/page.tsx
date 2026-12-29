import type { Metadata } from "next";
import {
  buildCanonicalUrl,
  getBreadcrumbJsonLd,
  PORTAL_METADATA,
} from "@/lib/constants/seo.constants";
import { ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import { EcosystemFleetSection, CtaBannerSection, JsonLdScript } from "@/features/marketing";

/**
 * @file apps/web/src/app/(marketing)/ecosystem/page.tsx
 * @description Dedicated ecosystem fleet showcase page detailing all connected AI and developer tools.
 * @module @devlab/portal-web/app/marketing/ecosystem
 */

export const metadata: Metadata = {
  title: "Application Fleet & Micro-Frontend Ecosystem | DevLab Portal",
  description:
    "Explore the unified DevLab fleet: FinAI, OrchestrAI, DevLab Guard, DevLab Logs, IncidentAI, and DevLab Portal.",
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.MARKETING_ECOSYSTEM),
  },
  openGraph: {
    title: "Application Fleet & Micro-Frontend Ecosystem | DevLab Portal",
    description:
      "Explore the unified DevLab fleet: FinAI, OrchestrAI, DevLab Guard, DevLab Logs, IncidentAI, and DevLab Portal.",
    url: buildCanonicalUrl(ROUTES.MARKETING_ECOSYSTEM),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default function EcosystemPage(): React.JSX.Element {
  const cta = UI_COPY.MARKETING.CTA_VARIANTS.ECOSYSTEM;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-page-top">
      <JsonLdScript
        data={getBreadcrumbJsonLd([
          { name: crumbs.HOME, path: ROUTES.HOME },
          { name: crumbs.ECOSYSTEM, path: ROUTES.MARKETING_ECOSYSTEM },
        ])}
      />
      <EcosystemFleetSection />
      <CtaBannerSection
        title={cta.TITLE}
        subtitle={cta.SUBTITLE}
        primaryAction={{
          label: cta.PRIMARY_LABEL,
          signedInLabel: cta.PRIMARY_SIGNED_IN_LABEL,
          href: ROUTES.LOGIN,
          authAware: true,
        }}
        secondaryAction={{ label: cta.SECONDARY_LABEL, href: ROUTES.MARKETING_DEVELOPERS }}
      />
    </div>
  );
}
