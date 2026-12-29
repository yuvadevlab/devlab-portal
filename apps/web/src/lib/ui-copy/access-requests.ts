/**
 * @file apps/web/src/lib/ui-copy/access-requests.ts
 * @description Centralized UI copy for public Request Access / Demo form and admin review console.
 * @module @devlab/portal-web/ui-copy/access-requests
 */

export const ACCESS_REQUESTS_COPY = {
  PUBLIC: {
    META_TITLE: "Request Access or Demo | DevLab Portal",
    META_DESCRIPTION:
      "Request operator access, a live demo, or integration details for any Yuva DevLab application.",
    BADGE: "Invite-Only Ecosystem",
    TITLE: "Request Access or a Demo",
    SUBTITLE:
      "DevLab applications do not use open self-signup. Submit your details below and we will review your request and follow up by email.",
    LABELS: {
      APP: "Application",
      NAME: "Full Name",
      EMAIL: "Work Email",
      GOAL: "What are you looking for?",
      NOTES: "Notes (optional)",
      SUBMIT: "Submit Request",
      SUBMITTING: "Submitting...",
    },
    PLACEHOLDERS: {
      NAME: "Your name",
      EMAIL: "you@company.com",
      GOAL: "App access, live demo, or integration question",
      NOTES: "Tell us briefly about your use case...",
    },
    APP_OPTIONS: [
      { value: "devlab-portal", label: "DevLab Portal" },
      { value: "fin-ai", label: "FinAI" },
      { value: "devlab-ai-studio", label: "DevLab AI Studio" },
      { value: "quant-ai", label: "QuantAI" },
      { value: "orchestr-ai", label: "OrchestrAI" },
      { value: "devlab-guard", label: "DevLab Guard" },
      { value: "devlab-logs", label: "DevLab Logs" },
    ],
    SUCCESS_TITLE: "Request Received",
    SUCCESS_BODY:
      "Thank you — your request has been recorded. We will review it and send a follow-up email shortly.",
    ERROR_GENERIC: "Unable to submit your request right now. Please try again.",
    SUBMIT_ANOTHER: "Submit Another Request",
  },
  ADMIN: {
    TITLE: "Access Requests",
    SUBTITLE: "Review incoming app access and demo requests across the DevLab ecosystem.",
    FILTER_ALL_STATUS: "All Statuses",
    FILTER_APP_PLACEHOLDER: "Filter by app ID...",
    REFRESH: "Refresh",
    EMPTY: "No access requests found.",
    LOADING: "Loading access requests...",
    ERROR_LOAD: "Failed to load access requests.",
    ERROR_REVIEW: "Failed to update request status.",
    COLUMNS: {
      APP: "App",
      REQUESTER: "Requester",
      GOAL: "Goal",
      NOTES: "Notes",
      STATUS: "Status",
      CREATED: "Submitted",
      ACTIONS: "Actions",
    },
    ACTION_APPROVE: "Approve",
    ACTION_REJECT: "Reject",
    EMPTY_CELL: "—",
  },
} as const;
