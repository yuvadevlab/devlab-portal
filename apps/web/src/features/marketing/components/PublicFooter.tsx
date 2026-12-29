/**
 * @file apps/web/src/features/marketing/components/PublicFooter.tsx
 * @description Standard semantic footer for public marketing and landing pages.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";
import Link from "next/link";
import { Layers } from "lucide-react";
import { ROUTES, EXTERNAL_ROUTES } from "@/lib/constants/routes";
import { UI_COPY } from "@/lib/ui-copy";
import { Text, UIHeading } from "@devlab-portal/ui";

export const PublicFooter: React.FC = () => {
  const copy = UI_COPY.MARKETING.FOOTER;
  const links = UI_COPY.MARKETING.PAGES.FOOTER_LINKS;

  return (
    <footer className="portal-mkt-footer">
      <div className="portal-mkt-container">
        <div className="portal-mkt-footer-grid">
          <div>
            <div className="portal-mkt-brand-link">
              <Layers size={18} />
              <span>{UI_COPY.MARKETING.BRAND_NAME}</span>
            </div>
            <Text className="portal-mkt-footer-desc">{copy.DESC}</Text>
          </div>

          <div>
            <UIHeading as="h4" className="portal-mkt-footer-heading">
              {copy.COL_PRODUCT}
            </UIHeading>
            <ul className="portal-mkt-footer-list">
              <li>
                <a
                  href={EXTERNAL_ROUTES.FIN_AI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.PRODUCT_FIN_AI}
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_ROUTES.ORCHESTR_AI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.PRODUCT_ORCHESTR_AI}
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_ROUTES.DEVLAB_GUARD}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.PRODUCT_GUARD}
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_ROUTES.DEVLAB_LOGS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.PRODUCT_LOGS}
                </a>
              </li>
              <li>
                <a
                  href={EXTERNAL_ROUTES.INCIDENT_AI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.PRODUCT_INCIDENT_AI}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <UIHeading as="h4" className="portal-mkt-footer-heading">
              {copy.COL_PLATFORM}
            </UIHeading>
            <ul className="portal-mkt-footer-list">
              <li>
                <Link href={ROUTES.MARKETING_ECOSYSTEM} className="portal-mkt-footer-link">
                  {links.PLATFORM_FLEET}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.MARKETING_ARCHITECTURE} className="portal-mkt-footer-link">
                  {links.PLATFORM_SPECS}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.MARKETING_DEVELOPERS} className="portal-mkt-footer-link">
                  {links.PLATFORM_DEVELOPERS}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.MARKETING_SECURITY} className="portal-mkt-footer-link">
                  {links.PLATFORM_SECURITY}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.MARKETING_ABOUT} className="portal-mkt-footer-link">
                  {links.PLATFORM_ABOUT}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.REQUEST_ACCESS} className="portal-mkt-footer-link">
                  {links.PLATFORM_REQUEST_ACCESS}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <UIHeading as="h4" className="portal-mkt-footer-heading">
              {copy.COL_LEGAL}
            </UIHeading>
            <ul className="portal-mkt-footer-list">
              <li>
                <Link href={ROUTES.PRIVACY_POLICY} className="portal-mkt-footer-link">
                  {links.LEGAL_PRIVACY}
                </Link>
              </li>
              <li>
                <Link href={ROUTES.TERMS_OF_SERVICE} className="portal-mkt-footer-link">
                  {links.LEGAL_TERMS}
                </Link>
              </li>
              <li>
                <a
                  href={EXTERNAL_ROUTES.DOCS}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="portal-mkt-footer-link"
                >
                  {links.LEGAL_GITHUB}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="portal-mkt-footer-bottom">
          <span>{copy.COPYRIGHT}</span>
          <span>{copy.DISCLAIMER}</span>
        </div>
      </div>
    </footer>
  );
};
