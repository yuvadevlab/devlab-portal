"use client";

/**
 * @file apps/web/src/features/access-requests/components/RequestAccessForm.tsx
 * @description Public form submitting app access or demo requests to Portal's centralized API.
 * @module @devlab/portal-web/features/access-requests/components
 */

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button, Input, Label, Text, Textarea, UIHeading } from "@devlab-portal/ui";
import { API_BASE_URL } from "@/lib/api-client";
import { API_ROUTES } from "@/lib/constants/routes";
import { ACCESS_REQUESTS_COPY } from "@/lib/ui-copy/access-requests";

export interface RequestAccessFormProps {
  defaultAppId?: string;
}

export const RequestAccessForm: React.FC<RequestAccessFormProps> = ({
  defaultAppId = "devlab-portal",
}) => {
  const copy = ACCESS_REQUESTS_COPY.PUBLIC;
  const [appId, setAppId] = useState(defaultAppId);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [primaryGoal, setPrimaryGoal] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE_URL.replace(/\/+$/, "")}${API_ROUTES.ACCESS_REQUESTS}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            appId,
            name,
            email,
            primaryGoal,
            notes,
            company_url_catch: honeypot,
          }),
        },
      );

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload?.message || copy.ERROR_GENERIC);
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setPrimaryGoal("");
      setNotes("");
      setHoneypot("");
    } catch {
      setError(copy.ERROR_GENERIC);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <article className="portal-mkt-card portal-mkt-legal-card">
        <div className="portal-mkt-legal-heading-row">
          <CheckCircle2 size={20} />
          <UIHeading as="h2" className="portal-mkt-card-title portal-mkt-legal-heading">
            {copy.SUCCESS_TITLE}
          </UIHeading>
        </div>
        <Text className="portal-mkt-card-desc">{copy.SUCCESS_BODY}</Text>
        <div>
          <Button type="button" variant="outline" onClick={() => setSubmitted(false)}>
            {copy.SUBMIT_ANOTHER}
          </Button>
        </div>
      </article>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="portal-mkt-card portal-mkt-legal-card">
      <div>
        <Label htmlFor="req-app">{copy.LABELS.APP}</Label>
        <select
          id="req-app"
          value={appId}
          onChange={(e) => setAppId(e.target.value)}
          className="dl-select-trigger"
          required
        >
          {copy.APP_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="req-name">{copy.LABELS.NAME}</Label>
        <Input
          id="req-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={copy.PLACEHOLDERS.NAME}
          required
          minLength={2}
          maxLength={100}
        />
      </div>

      <div>
        <Label htmlFor="req-email">{copy.LABELS.EMAIL}</Label>
        <Input
          id="req-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={copy.PLACEHOLDERS.EMAIL}
          required
          maxLength={150}
        />
      </div>

      <div>
        <Label htmlFor="req-goal">{copy.LABELS.GOAL}</Label>
        <Input
          id="req-goal"
          type="text"
          value={primaryGoal}
          onChange={(e) => setPrimaryGoal(e.target.value)}
          placeholder={copy.PLACEHOLDERS.GOAL}
          maxLength={80}
        />
      </div>

      <div>
        <Label htmlFor="req-notes">{copy.LABELS.NOTES}</Label>
        <Textarea
          id="req-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={copy.PLACEHOLDERS.NOTES}
          maxLength={500}
          rows={4}
        />
      </div>

      {/* Hidden honeypot field for bot filtering */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        style={{ display: "none" }}
      />

      {error && (
        <Text className="portal-mkt-card-desc" role="alert">
          {error}
        </Text>
      )}

      <div>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? copy.LABELS.SUBMITTING : copy.LABELS.SUBMIT}
        </Button>
      </div>
    </form>
  );
};
