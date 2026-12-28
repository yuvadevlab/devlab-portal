"use client";

/**
 * @file apps/web/src/components/layout/portal-info-dialog.tsx
 * @description Reusable Info icon trigger and explanation dialog for technical Portal sections.
 * @module @devlab/portal-web/components/layout/portal-info-dialog
 */

import React, { useState } from "react";
import { Info } from "lucide-react";
import { Button, Dialog, DialogBody, DialogContent, DialogFooter, Text } from "@devlab-portal/ui";
import { PortalDialogHeader } from "./portal-dialog-header";
import { UI_COPY } from "@/lib/ui-copy";
import type { PortalInfoContent } from "@/lib/ui-copy/info";

export interface PortalInfoDialogProps {
  /** Centralized info content dictionary entry */
  content: PortalInfoContent;
}

/**
 * Renders a subtle Info icon button that opens a structured plain-language guide dialog.
 */
export function PortalInfoDialog({ content }: PortalInfoDialogProps): React.JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label={content.triggerLabel}
        title={content.triggerLabel}
        className="portal-info-trigger"
      >
        <Info className="btn-icon-xs" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="md">
          <PortalDialogHeader icon={Info} title={content.title} description={content.subtitle} />

          <DialogBody className="modal-body-padded">
            <div className="portal-info-list">
              {content.items.map((item) => (
                <div key={item.heading} className="portal-info-item">
                  <div className="portal-info-item-title">{item.heading}</div>
                  <Text className="portal-info-item-desc">{item.detail}</Text>
                </div>
              ))}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              onClick={() => setOpen(false)}
              className="modal-footer-btn modal-footer-btn-primary"
            >
              {UI_COPY.INFO.GOT_IT}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
