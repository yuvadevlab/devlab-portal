/**
 * @file apps/web/src/app/llms.txt/route.ts
 * @description Curated machine-readable documentation manifest for AI search engines and knowledg-ai crawling.
 * @module @devlab/portal-web/app/llms
 */

import { NextResponse } from "next/server";
import { APP_ROUTES } from "@/lib/constants/routes";
import { buildCanonicalUrl } from "@/lib/constants/seo.constants";

export async function GET(): Promise<NextResponse> {
  const lines = [
    "# DevLab Portal",
    "",
    "> Unified RS256 OIDC identity authority, API key lifecycle manager, sub-millisecond Redis kill-switch bus, and multi-tenant governance control plane for the Yuva DevLab ecosystem.",
    "",
    "## Public Documentation",
    `- [Overview](${buildCanonicalUrl(APP_ROUTES.HOME)}): Platform capabilities, ecosystem topology, workflow summary, and FAQ.`,
    `- [Architecture & OIDC Specs](${buildCanonicalUrl(APP_ROUTES.ARCHITECTURE)}): RS256 asymmetric token issuance, JWKS discovery, key rotation, Redis Pub/Sub revocation, RBAC, and dual health checks.`,
    `- [Developer Integration](${buildCanonicalUrl(APP_ROUTES.DEVELOPERS)}): SDK quickstart (@yuva-devlab/auth-client, @yuva-devlab/auth-server), prefixed API keys (dl_live_ / dl_test_), discovery endpoints, and troubleshooting.`,
    `- [Security & Governance](${buildCanonicalUrl(APP_ROUTES.SECURITY)}): Cryptographic guarantees, immutable audit ledger, tenant isolation, rate limiting, and secret handling.`,
    `- [Application Fleet](${buildCanonicalUrl(APP_ROUTES.ECOSYSTEM)}): Overview of every connected first-party app and how each authenticates through Portal.`,
    `- [About Yuva DevLab](${buildCanonicalUrl(APP_ROUTES.ABOUT)}): Engineering philosophy, standards, and ecosystem mission.`,
    `- [Request Access or Demo](${buildCanonicalUrl(APP_ROUTES.REQUEST_ACCESS)}): Submit an access request, demo inquiry, or integration question for any DevLab app.`,
    "",
    "## Policies",
    `- [Privacy Policy](${buildCanonicalUrl(APP_ROUTES.PRIVACY_POLICY)})`,
    `- [Terms of Service](${buildCanonicalUrl(APP_ROUTES.TERMS_OF_SERVICE)})`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
