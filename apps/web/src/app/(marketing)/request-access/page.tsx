import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import {
  buildCanonicalUrl,
  getBreadcrumbJsonLd,
  PORTAL_METADATA,
} from "@/lib/constants/seo.constants";
import { ROUTES } from "@/lib/constants/routes";
import { ACCESS_REQUESTS_COPY } from "@/lib/ui-copy/access-requests";
import { UI_COPY } from "@/lib/ui-copy";
import { JsonLdScript, MarketingPageHeader } from "@/features/marketing";
import { RequestAccessForm } from "@/features/access-requests/components/RequestAccessForm";

/**
 * @file apps/web/src/app/(marketing)/request-access/page.tsx
 * @description Public standalone Request Access / Demo page shared across the DevLab ecosystem.
 * @module @devlab/portal-web/app/marketing/request-access
 */

const copy = ACCESS_REQUESTS_COPY.PUBLIC;

export const metadata: Metadata = {
  title: copy.META_TITLE,
  description: copy.META_DESCRIPTION,
  alternates: {
    canonical: buildCanonicalUrl(ROUTES.REQUEST_ACCESS),
  },
  openGraph: {
    title: copy.META_TITLE,
    description: copy.META_DESCRIPTION,
    url: buildCanonicalUrl(ROUTES.REQUEST_ACCESS),
    siteName: PORTAL_METADATA.SITE_NAME,
    images: [{ url: PORTAL_METADATA.OG_IMAGE }],
  },
};

export default async function RequestAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ app?: string }>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const crumbs = UI_COPY.MARKETING.PAGES.BREADCRUMB;

  return (
    <div className="portal-mkt-legal-page">
      <JsonLdScript
        data={getBreadcrumbJsonLd([
          { name: crumbs.HOME, path: ROUTES.HOME },
          { name: copy.TITLE, path: ROUTES.REQUEST_ACCESS },
        ])}
      />
      <MarketingPageHeader
        badge={copy.BADGE}
        badgeIcon={<Sparkles size={14} />}
        title={copy.TITLE}
        subtitle={copy.SUBTITLE}
      />
      <div className="portal-mkt-container">
        <RequestAccessForm defaultAppId={params.app || "devlab-portal"} />
      </div>
    </div>
  );
}
