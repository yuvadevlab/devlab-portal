"use client";

/**
 * @file apps/web/src/features/team/components/app-access-checklist.tsx
 * @description Reusable application entitlement checklist shared by Invite and Edit Access modals.
 * @module @devlab/portal-web/features/team/components/app-access-checklist
 */

import React from "react";
import { Checkbox, Label, Text } from "@devlab-portal/ui";
import { AppAccessScope } from "@/lib/constants/enums";
import type { RegisteredApp } from "@/lib/api-client";
import { UI_COPY } from "@/lib/ui-copy";

export interface AppAccessChecklistProps {
  /** Catalog of registered ecosystem applications */
  apps: RegisteredApp[];
  /** Currently selected application IDs (`*` for wildcard access) */
  selectedApps: string[];
  /** State updater for selected application IDs */
  onChange: (next: string[]) => void;
  /** Whether to show the wildcard (`*`) "All ecosystem applications" option */
  allowWildcard?: boolean;
}

/**
 * Renders the standardized `.invite-apps-grid` checklist for granting/revoking per-app access.
 */
export function AppAccessChecklist({
  apps,
  selectedApps,
  onChange,
  allowWildcard = false,
}: AppAccessChecklistProps): React.JSX.Element {
  const hasWildcard = allowWildcard && selectedApps.includes(AppAccessScope.ALL);

  const toggleWildcard = (checked: boolean) => {
    onChange(checked ? [AppAccessScope.ALL] : []);
  };

  const toggleApp = (appId: string, checked: boolean) => {
    const base = selectedApps.filter((item) => item !== AppAccessScope.ALL);
    if (checked) {
      onChange(base.includes(appId) ? base : [...base, appId]);
    } else {
      onChange(base.filter((item) => item !== appId));
    }
  };

  return (
    <div className="form-field-group">
      <Label className="form-field-label">{UI_COPY.TEAM.MODAL.APPLICATIONS_LABEL}</Label>
      <Text className="form-field-hint">{UI_COPY.TEAM.MODAL.APPLICATIONS_DESCRIPTION}</Text>
      <div className="invite-apps-grid">
        {allowWildcard && (
          <label className="invite-app-item">
            <Checkbox
              checked={hasWildcard}
              onCheckedChange={(checked) => toggleWildcard(Boolean(checked))}
            />
            <span className="invite-app-name">{UI_COPY.TEAM.APP_ACCESS.ALL_APPS_OPTION}</span>
          </label>
        )}

        {apps.length === 0 ? (
          <Text className="invite-apps-empty">{UI_COPY.TEAM.MODAL.NO_APPLICATIONS}</Text>
        ) : (
          apps.map((app) => (
            <label key={app.id || app.appId} className="invite-app-item">
              <Checkbox
                checked={hasWildcard || selectedApps.includes(app.appId)}
                disabled={hasWildcard}
                onCheckedChange={(checked) => toggleApp(app.appId, Boolean(checked))}
              />
              <span className="invite-app-name">{app.name}</span>
            </label>
          ))
        )}
      </div>
    </div>
  );
}
