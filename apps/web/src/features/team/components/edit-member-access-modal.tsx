"use client";

/**
 * @file apps/web/src/features/team/components/edit-member-access-modal.tsx
 * @description Modal dialog for granting or revoking application access for an existing tenant member.
 * @module @devlab/portal-web/features/team/components/edit-member-access-modal
 */

import React, { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, Dialog, DialogBody, DialogContent, DialogFooter, toast } from "@devlab-portal/ui";
import { PortalDialogHeader } from "@/components/layout/portal-dialog-header";
import type { RegisteredApp } from "@/lib/api-client";
import { UI_COPY } from "@/lib/ui-copy";
import { useUpdateMember } from "@/features/team/api";
import type { UserMember } from "@/features/team/types";
import { AppAccessChecklist } from "./app-access-checklist";

export interface EditMemberAccessModalProps {
  /** Member currently being edited, or null when closed */
  member: UserMember | null;
  /** Registered applications catalog */
  apps: RegisteredApp[];
  /** Callback invoked when the modal closes */
  onClose: () => void;
}

/**
 * Dialog allowing tenant admins to grant or remove per-app entitlements for an existing member.
 */
export function EditMemberAccessModal({
  member,
  apps,
  onClose,
}: EditMemberAccessModalProps): React.JSX.Element {
  const updateMember = useUpdateMember();
  const [selectedApps, setSelectedApps] = useState<string[]>([]);

  useEffect(() => {
    setSelectedApps(member?.allowedApps ?? []);
  }, [member]);

  const handleSave = async () => {
    if (!member) return;
    try {
      await updateMember.mutateAsync({
        id: member.id,
        payload: { allowedApps: selectedApps },
      });
      toast.success(UI_COPY.TEAM.APP_ACCESS.UPDATED_TOAST);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : UI_COPY.TEAM.APP_ACCESS.UPDATE_FAILED_TOAST);
    }
  };

  return (
    <Dialog open={Boolean(member)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent size="md">
        <PortalDialogHeader
          icon={ShieldCheck}
          title={UI_COPY.TEAM.APP_ACCESS.EDIT_MODAL_TITLE}
          description={UI_COPY.TEAM.APP_ACCESS.EDIT_MODAL_DESC(member?.email ?? "")}
        />

        <DialogBody className="modal-body-padded">
          <AppAccessChecklist
            apps={apps}
            selectedApps={selectedApps}
            onChange={setSelectedApps}
            allowWildcard
          />
        </DialogBody>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} className="modal-footer-btn">
            {UI_COPY.COMMON.ACTIONS.CANCEL}
          </Button>
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={updateMember.isPending}
            className="modal-footer-btn modal-footer-btn-primary"
          >
            <ShieldCheck className="btn-icon" />
            {updateMember.isPending
              ? UI_COPY.TEAM.APP_ACCESS.SAVING_ACCESS
              : UI_COPY.TEAM.APP_ACCESS.SAVE_ACCESS}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
