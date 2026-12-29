/**
 * @file apps/web/src/features/marketing/components/JsonLdScript.tsx
 * @description Renders Schema.org JSON-LD structured data scripts for SEO and crawler ingestion.
 * @module @devlab/portal-web/features/marketing/components
 */

import React from "react";

export interface JsonLdScriptProps {
  data: Record<string, unknown> | readonly Record<string, unknown>[];
}

export const JsonLdScript: React.FC<JsonLdScriptProps> = ({ data }) => {
  const schemas = Array.isArray(data) ? data : [data];

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={String(schema["@id"] ?? schema["@type"] ?? index)}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  );
};
