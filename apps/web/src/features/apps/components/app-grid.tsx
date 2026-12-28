"use client";

/**
 * @file apps/web/src/features/apps/components/app-grid.tsx
 * @description Application catalog grid with search filtering, environment tabs, and register card.
 * Fully built with @devlab-portal/ui Input, Button, and layout primitives.
 * @module @devlab/portal-web/features/apps/components/app-grid
 */

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button, SearchInput, Text } from "@devlab-portal/ui";
import { AppCard } from "./app-card";
import { RecentActivity } from "./recent-activity";
import { PortalInfoDialog } from "@/components/layout/portal-info-dialog";
import { TabKey } from "@/lib/constants/enums";
import { UI_COPY } from "@/lib/ui-copy";
import type { RegisteredApp } from "@/features/apps/types";
import type { AuditLog } from "@/features/audit/types";

interface AppGridProps {
  apps: RegisteredApp[];
  auditLogs: AuditLog[];
  onOpenRegisterModal: () => void;
  onOpenSettings: (app: RegisteredApp) => void;
  onToggleKillSwitch: (app: RegisteredApp) => void;
  onOpenSupervisor?: (app: RegisteredApp) => void;
  onNavigateTab: (tab: TabKey) => void;
}

export const AppGrid: React.FC<AppGridProps> = ({
  apps,
  auditLogs,
  onOpenRegisterModal,
  onOpenSettings,
  onToggleKillSwitch,
  onOpenSupervisor,
  onNavigateTab,
}) => {
  const [search, setSearch] = useState("");
  const [selectedEnv, setSelectedEnv] = useState<string>(UI_COPY.COMMON.FILTERS.ALL);

  const environments = [
    { key: UI_COPY.COMMON.FILTERS.ALL, label: UI_COPY.APPS.TOOLBAR.ALL_ENVIRONMENTS },
    { key: "production", label: UI_COPY.APPS.TOOLBAR.PRODUCTION },
    // { key: "staging", label: UI_COPY.APPS.TOOLBAR.STAGING },
    { key: "local_dev", label: UI_COPY.APPS.TOOLBAR.LOCAL_DEV },
  ];

  const filteredApps = apps.filter((app) => {
    const matchesSearch =
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.appId.toLowerCase().includes(search.toLowerCase()) ||
      (app.description && app.description.toLowerCase().includes(search.toLowerCase()));

    const matchesEnv =
      selectedEnv === UI_COPY.COMMON.FILTERS.ALL || app.environment === selectedEnv;
    return matchesSearch && matchesEnv;
  });

  return (
    <>
      {/* Filter and Search Toolbar */}
      <div className="app-toolbar">
        <div className="app-toolbar-search-group">
          <div className="search-field">
            <SearchInput
              placeholder={UI_COPY.APPS.TOOLBAR.SEARCH_PLACEHOLDER}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch("")}
              aria-label={UI_COPY.APPS.TOOLBAR.SEARCH_PLACEHOLDER}
              className="app-search-input"
            />
          </div>
          <span className="app-count-tag">
            {filteredApps.length} {UI_COPY.APPS.TOOLBAR.APPS_SUFFIX}
          </span>
        </div>

        <div className="app-toolbar-actions-group">
          <PortalInfoDialog content={UI_COPY.INFO.APPS} />
          <div className="segmented">
            {environments.map((env) => (
              <Button
                key={env.key}
                variant="ghost"
                size="sm"
                className={`segment ${selectedEnv === env.key ? "active" : ""}`}
                onClick={() => setSelectedEnv(env.key)}
              >
                {env.label}
              </Button>
            ))}
          </div>

          <Button size="sm" onClick={onOpenRegisterModal} className="app-register-btn">
            <Plus className="btn-icon" />
            {UI_COPY.APPS.CARD.REGISTER_BTN}
          </Button>
        </div>
      </div>

      {/* 3-Column Responsive Apps Grid */}
      <div className="app-grid">
        {filteredApps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            onOpenSettings={onOpenSettings}
            onToggleKillSwitch={onToggleKillSwitch}
            onOpenSupervisor={onOpenSupervisor}
          />
        ))}
      </div>

      {filteredApps.length === 0 && (
        <Text className="empty-state">{UI_COPY.APPS.CARD.EMPTY_SEARCH}</Text>
      )}

      {/* Live Recent Activity Feed */}
      <RecentActivity auditLogs={auditLogs} apps={apps} onNavigateTab={onNavigateTab} />
    </>
  );
};
