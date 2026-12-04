"use client";

/**
 * @file apps/web/src/features/apps/components/register-wizard/register-app-modal.tsx
 * @description 4-step registration wizard orchestrator for onboarding new microservices into DevLab.
 * Fully built with @devlab-portal/ui Dialog and Button components.
 * @module @devlab/portal-web/features/apps/components/register-wizard
 */

import React, { useState } from "react";
import { ArrowRight, ArrowLeft, Check, Sparkles } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@devlab-portal/ui";
import { logger } from "@/lib/logger";
import { UI_COPY } from "@/lib/ui-copy";
import { AppEnvironment, FEATURE_FLAGS } from "@/lib/constants";
import { WizardStepIdentity } from "./wizard-step-identity";
import { WizardStepRuntime } from "./wizard-step-runtime";
import { WizardStepNetwork } from "./wizard-step-network";
import { WizardStepBranding } from "./wizard-step-branding";
import { WizardStepCredentials } from "./wizard-step-credentials";
import { buildCreateAppPayload } from "./wizard-payload.helper";
import type { RegisterWizardFormState, CreateAppPayload } from "@/features/apps/types";

interface RegisterAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateAppPayload) => Promise<{ clientSecret: string }>;
  onSuccess: () => void;
}

const INITIAL_FORM: RegisterWizardFormState = {
  name: "",
  appId: "",
  slug: "",
  description: "",
  environment: AppEnvironment.LOCAL_DEV,
  originUrl: "",
  apiUrl: "",
  healthUrl: "",
  callbackUrls: "",
  themeColor: "",
  iconUrl: "",
  maintenanceNote: "",
  workingDir: "",
  devCommand: "",
  buildCommand: "",
  startCommand: "",
  dependsOn: FEATURE_FLAGS.ENABLE_LOCAL_SUPERVISOR ? ["devlab-portal"] : [],
};

enum WizardStepKey {
  IDENTITY = "identity",
  RUNTIME = "runtime",
  NETWORK = "network",
  BRANDING = "branding",
  CREDENTIALS = "credentials",
}

const ACTIVE_WIZARD_STEPS: readonly WizardStepKey[] = FEATURE_FLAGS.ENABLE_LOCAL_SUPERVISOR
  ? [
      WizardStepKey.IDENTITY,
      WizardStepKey.RUNTIME,
      WizardStepKey.NETWORK,
      WizardStepKey.BRANDING,
      WizardStepKey.CREDENTIALS,
    ]
  : [
      WizardStepKey.IDENTITY,
      WizardStepKey.NETWORK,
      WizardStepKey.BRANDING,
      WizardStepKey.CREDENTIALS,
    ];

const STEP_TITLE_MAP: Record<WizardStepKey, string> = {
  [WizardStepKey.IDENTITY]: UI_COPY.APPS.WIZARD.STEP_1_TITLE,
  [WizardStepKey.RUNTIME]: UI_COPY.APPS.WIZARD.STEP_2_TITLE,
  [WizardStepKey.NETWORK]: UI_COPY.APPS.WIZARD.STEP_3_TITLE,
  [WizardStepKey.BRANDING]: UI_COPY.APPS.WIZARD.STEP_4_TITLE,
  [WizardStepKey.CREDENTIALS]: UI_COPY.APPS.WIZARD.STEP_5_TITLE,
};

export const RegisterAppModal: React.FC<RegisterAppModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  onSuccess,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedSecret, setGeneratedSecret] = useState<string>("");
  const [form, setForm] = useState<RegisterWizardFormState>(INITIAL_FORM);

  const currentStepKey = ACTIVE_WIZARD_STEPS[stepIndex] ?? WizardStepKey.IDENTITY;

  const handleFieldChange = (fields: Partial<RegisterWizardFormState>) => {
    setForm((prev) => ({ ...prev, ...fields }));
  };

  const handleNext = async () => {
    if (currentStepKey === WizardStepKey.IDENTITY) {
      if (!form.name.trim() || !form.appId.trim()) return;
      setStepIndex((i) => i + 1);
      return;
    }
    if (currentStepKey === WizardStepKey.RUNTIME) {
      setStepIndex((i) => i + 1);
      return;
    }
    if (currentStepKey === WizardStepKey.NETWORK) {
      if (!form.originUrl.trim()) return;
      setStepIndex((i) => i + 1);
      return;
    }

    if (currentStepKey === WizardStepKey.BRANDING) {
      setIsSubmitting(true);
      try {
        const payload = buildCreateAppPayload(form);
        const result = await onSubmit(payload);
        setGeneratedSecret(result.clientSecret);
        setStepIndex((i) => i + 1);
        onSuccess();
      } catch (err) {
        logger.error("Failed to register app:", err);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleClose = () => {
    setStepIndex(0);
    setGeneratedSecret("");
    setForm(INITIAL_FORM);
    onClose();
  };

  const isNextDisabled =
    isSubmitting ||
    (currentStepKey === WizardStepKey.IDENTITY && (!form.name.trim() || !form.appId.trim())) ||
    (currentStepKey === WizardStepKey.NETWORK && !form.originUrl.trim());

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent size="xl">
        <DialogHeader>
          <div className="wizard-header-group">
            <div className="wizard-header-icon-box">
              <Sparkles className="wizard-header-icon" />
            </div>
            <div>
              <DialogTitle className="wizard-modal-title">
                {UI_COPY.APPS.WIZARD.MODAL_TITLE}
              </DialogTitle>
              <DialogDescription className="wizard-modal-desc">
                {STEP_TITLE_MAP[currentStepKey]}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="wizard-dots-row">
          {ACTIVE_WIZARD_STEPS.map((step, idx) => (
            <div
              key={step}
              className={`wizard-dot ${
                stepIndex === idx ? "active" : stepIndex > idx ? "completed" : "pending"
              }`}
            />
          ))}
        </div>

        <DialogBody className="wizard-dialog-body">
          {currentStepKey === WizardStepKey.IDENTITY && (
            <WizardStepIdentity form={form} onChange={handleFieldChange} />
          )}
          {currentStepKey === WizardStepKey.RUNTIME && (
            <WizardStepRuntime form={form} onChange={handleFieldChange} />
          )}
          {currentStepKey === WizardStepKey.NETWORK && (
            <WizardStepNetwork form={form} onChange={handleFieldChange} />
          )}
          {currentStepKey === WizardStepKey.BRANDING && (
            <WizardStepBranding form={form} onChange={handleFieldChange} />
          )}
          {currentStepKey === WizardStepKey.CREDENTIALS && (
            <WizardStepCredentials appId={form.appId} clientSecret={generatedSecret} />
          )}
        </DialogBody>

        <DialogFooter className="wizard-dialog-footer">
          {stepIndex > 0 && currentStepKey !== WizardStepKey.CREDENTIALS ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              className="wizard-nav-btn"
            >
              <ArrowLeft className="button-icon-prefix" />
              {UI_COPY.COMMON.ACTIONS.BACK}
            </Button>
          ) : (
            <div />
          )}

          <div className="wizard-footer-actions">
            {currentStepKey !== WizardStepKey.CREDENTIALS ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClose}
                  className="wizard-nav-btn"
                >
                  {UI_COPY.COMMON.ACTIONS.CANCEL}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleNext}
                  disabled={isNextDisabled}
                  className="wizard-nav-btn wizard-nav-primary"
                >
                  {isSubmitting ? (
                    UI_COPY.COMMON.ACTIONS.REGISTERING
                  ) : currentStepKey === WizardStepKey.BRANDING ? (
                    <>
                      {UI_COPY.COMMON.ACTIONS.REGISTER}
                      <Check className="button-icon-suffix" />
                    </>
                  ) : (
                    <>
                      {UI_COPY.COMMON.ACTIONS.NEXT}
                      <ArrowRight className="button-icon-suffix" />
                    </>
                  )}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                size="sm"
                onClick={handleClose}
                className="wizard-nav-btn wizard-nav-primary"
              >
                {UI_COPY.COMMON.ACTIONS.FINISH}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
