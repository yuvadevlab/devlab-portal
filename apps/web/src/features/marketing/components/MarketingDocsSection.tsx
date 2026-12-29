/**
 * @file apps/web/src/features/marketing/components/MarketingDocsSection.tsx
 * @description Reusable documentation section rendering code quickstarts and structured spec tables.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";
import { Text, UIHeading } from "@devlab-portal/ui";

export interface DocCodeSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
}

export interface DocTableRow {
  key: string;
  col1: string;
  col2: string;
  col3: string;
}

export interface MarketingDocsSectionProps {
  sectionTitle: string;
  sectionSubtitle: string;
  snippets?: readonly DocCodeSnippet[];
  table?: {
    headers: readonly [string, string, string];
    rows: readonly DocTableRow[];
  };
}

export const MarketingDocsSection: React.FC<MarketingDocsSectionProps> = ({
  sectionTitle,
  sectionSubtitle,
  snippets,
  table,
}) => (
  <section className="portal-mkt-section portal-mkt-section--bordered">
    <div className="portal-mkt-container">
      <div className="portal-mkt-section-header">
        <UIHeading as="h2" className="portal-mkt-section-title">
          {sectionTitle}
        </UIHeading>
        <Text className="portal-mkt-section-sub">{sectionSubtitle}</Text>
      </div>

      {snippets && snippets.length > 0 && (
        <div className="portal-mkt-faq-list portal-mkt-docs-stack">
          {snippets.map((snippet) => (
            <article key={snippet.id} className="portal-mkt-card">
              <UIHeading as="h3" className="portal-mkt-card-title">
                {snippet.title}
              </UIHeading>
              <Text className="portal-mkt-card-desc">{snippet.description}</Text>
              <pre className="portal-mkt-code-block">
                <code>{snippet.code}</code>
              </pre>
            </article>
          ))}
        </div>
      )}

      {table && table.rows.length > 0 && (
        <div className="portal-mkt-faq-list portal-mkt-docs-stack">
          <div className="dl-table-wrap">
            <table className="dl-table">
              <thead>
                <tr>
                  <th>{table.headers[0]}</th>
                  <th>{table.headers[1]}</th>
                  <th>{table.headers[2]}</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row.key}>
                    <td>
                      <code>{row.col1}</code>
                    </td>
                    <td>{row.col2}</td>
                    <td>{row.col3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  </section>
);
