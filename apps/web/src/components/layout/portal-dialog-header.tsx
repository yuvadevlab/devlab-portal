"use client";

/**
 * @file apps/web/src/components/layout/portal-dialog-header.tsx
 * @description Shared dialog header with icon badge, bold title, and description matching Portal modal spacing.
 * @module @devlab/portal-web/components/layout/portal-dialog-header
 */

import React from "react";
import type { LucideIcon } from "lucide-react";
import { DialogDescription, DialogHeader, DialogTitle } from "@devlab-portal/ui";

export interface PortalDialogHeaderProps {
  /** Lucide icon component rendered inside the primary icon badge */
  icon: LucideIcon;
  /** Dialog heading title */
  title: string;
  /** Supporting subtitle/description */
  description: string;
}

/**
 * Standardized Portal modal header used across Team, IAM, and Info dialogs.
 */
export function PortalDialogHeader({
  icon: Icon,
  title,
  description,
}: PortalDialogHeaderProps): React.JSX.Element {
  return (
    <DialogHeader>
      <div className="modal-header-row">
        <div className="modal-header-icon-box primary">
          <Icon className="modal-header-icon" />
        </div>
        <div>
          <DialogTitle className="modal-title-bold">{title}</DialogTitle>
          <DialogDescription className="modal-desc">{description}</DialogDescription>
        </div>
      </div>
    </DialogHeader>
  );
}
