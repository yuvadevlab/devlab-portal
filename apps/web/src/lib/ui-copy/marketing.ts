/**
 * @file apps/web/src/lib/ui-copy/marketing.ts
 * @description Master UI copy catalog for DevLab Portal public marketing and capability landing pages.
 * Eliminates all raw string literals across public layouts, heroes, cards, and footers.
 * @module @devlab/portal-web/ui-copy/marketing
 */

import { MARKETING_FAQS } from "./marketing-faq";
import { MARKETING_PAGES_COPY } from "./marketing-pages";

export const MARKETING_COPY = {
  BRAND_NAME: "DevLab Portal",
  BADGES: {
    CONTROL_PLANE: "Ecosystem Control Plane",
    SECURITY: "Zero-Trust Security",
    ARCHITECTURE: "Sub-Millisecond Event Bus",
    FLEET: "Connected Applications",
    OPEN_SOURCE: "Enterprise Ready",
    FAQ: "Frequently Asked Questions",
    STATUS_LIVE: "Live Production",
  },
  HERO: {
    HEADLINE_PREFIX: "The Unified Control Plane for",
    HEADLINE_ACCENT: "Autonomous AI & Micro-Frontends",
    SUBTITLE:
      "Centralized RS256 OIDC authority, sub-millisecond Redis kill-switch propagation, multi-tenant RBAC, and governance across the DevLab multi-repo ecosystem.",
    CTA_CONSOLE: "Launch Control Plane",
    CTA_ECOSYSTEM: "Explore Fleet",
    TRUST_1: "RS256 OIDC & JWKS Token Issuance",
    TRUST_2: "<1ms Sub-Millisecond Redis Revocation",
    TRUST_3: "Multi-Tenant RBAC & Organization Isolation",
  },
  FLEET: {
    SECTION_BADGE: "Application Fleet",
    SECTION_TITLE: "One Identity. One Control Plane. Six Unified Platforms.",
    SECTION_SUB:
      "Every tool in the DevLab ecosystem coordinates through the Portal for cryptographic credentials, telemetry, and security.",
    ACTION: "Explore capability",
  },
  ARCHITECTURE: {
    SECTION_BADGE: "System Topology",
    SECTION_TITLE: "Engineered for High-Frequency Identity & Event Governance",
    SECTION_SUB:
      "A distributed security bus that eliminates decentralized token validation and slow database lookups.",
    STEP_1_NUM: "01",
    STEP_1_TITLE: "Register & Onboard Service",
    STEP_1_DESC:
      "Register apps with dedicated callbacks, origins, health probes, and process supervisor commands.",
    STEP_2_NUM: "02",
    STEP_2_TITLE: "Issue Cryptographic Tokens",
    STEP_2_DESC:
      "Generate prefixed API keys (dl_live_ / dl_test_) and RS256 signed OIDC JSON Web Tokens verified via JWKS.",
    STEP_3_NUM: "03",
    STEP_3_TITLE: "Instant Sub-Millisecond Revocation",
    STEP_3_DESC:
      "Publish revocation signals across Redis Pub/Sub, evicting compromised credentials in under 1 millisecond.",
  },
  SECURITY: {
    SECTION_BADGE: "Security & Trust",
    SECTION_TITLE: "Zero-Trust Identity with Cryptographic Guarantees",
    SECTION_SUB:
      "Hardened security posture designed for enterprise compliance and distributed microservice workloads.",
    CARD_1_TITLE: "RS256 Asymmetric Cryptography",
    CARD_1_DESC:
      "All sessions and service-to-service communications are validated against public keys discovered at /.well-known/jwks.json.",
    CARD_2_TITLE: "Redis Kill-Switch Bus",
    CARD_2_DESC:
      "Instant key rotation and tenant eviction with sub-millisecond propagation across all running workers.",
    CARD_3_TITLE: "Immutable Security Audit Ledger",
    CARD_3_DESC:
      "Cryptographically signed audit logs for all administrative operations, permission changes, and access grants.",
  },
  FAQ: {
    SECTION_BADGE: "Knowledge Base",
    SECTION_TITLE: "Frequently Asked Questions",
    ITEMS: MARKETING_FAQS,
  },
  CTA_BANNER: {
    TITLE: "Ready to Unify Your Distributed AI Infrastructure?",
    SUBTITLE: "Access the DevLab Control Plane or integrate with the OIDC authority today.",
    ACTION_PRIMARY: "Sign In",
    ACTION_SECONDARY: "View Architecture",
  },
  CTA_VARIANTS: {
    HOME: {
      TITLE: "Ready to Unify Your Distributed AI Infrastructure?",
      SUBTITLE: "Sign in to the DevLab Control Plane or inspect the RS256 OIDC architecture.",
      PRIMARY_LABEL: "Sign In",
      PRIMARY_SIGNED_IN_LABEL: "Open Console",
      SECONDARY_LABEL: "View Architecture",
    },
    ARCHITECTURE: {
      TITLE: "Ready to Integrate With the OIDC Authority?",
      SUBTITLE:
        "Follow the developer quickstart to wire RS256 JWKS verification, SSO callbacks, and scoped API keys.",
      PRIMARY_LABEL: "Developer Docs",
      SECONDARY_LABEL: "Explore Fleet",
    },
    DEVELOPERS: {
      TITLE: "Need Deep Protocol & Security Details?",
      SUBTITLE:
        "Review the cryptographic guarantees, Redis revocation bus, and multi-tenant isolation model.",
      PRIMARY_LABEL: "Sign In",
      PRIMARY_SIGNED_IN_LABEL: "Open Console",
      SECONDARY_LABEL: "Security & Governance",
    },
    ECOSYSTEM: {
      TITLE: "Build on the Unified DevLab Identity Layer",
      SUBTITLE:
        "Connect your next service using @yuva-devlab/auth-client and manage keys from one console.",
      PRIMARY_LABEL: "Open Console",
      PRIMARY_SIGNED_IN_LABEL: "Open Console",
      SECONDARY_LABEL: "Developer Docs",
    },
    SECURITY: {
      TITLE: "Verify Our Architecture End to End",
      SUBTITLE: "Inspect the token issuance flow, dual health checks, and SDK integration guides.",
      PRIMARY_LABEL: "View Architecture",
      SECONDARY_LABEL: "Developer Docs",
    },
    ABOUT: {
      TITLE: "Explore the Platforms Running on DevLab Portal",
      SUBTITLE:
        "See how FinAI, OrchestrAI, DevLab Guard, DevLab Logs, and IncidentAI share one identity plane.",
      PRIMARY_LABEL: "Explore Fleet",
      SECONDARY_LABEL: "Developer Docs",
    },
  },
  NAV: {
    ARIA_NAV: "Public navigation menu",
    ARIA_DRAWER: "Mobile navigation drawer",
    ECOSYSTEM: "Ecosystem",
    ARCHITECTURE: "Architecture",
    DEVELOPERS: "Developers",
    SECURITY: "Security",
    ABOUT: "About",
    SIGN_IN: "Sign In",
    OPEN_CONSOLE: "Open Console",
    CONSOLE: "Console",
    SWITCH_TO_DARK_THEME: "Switch to dark theme",
    SWITCH_TO_LIGHT_THEME: "Switch to light theme",
    OPEN_MOBILE_MENU: "Open mobile menu",
    CLOSE_MOBILE_MENU: "Close mobile menu",
  },
  FOOTER: {
    DESC: "DevLab Portal is the centralized identity authority, API key lifecycle manager, and governance control plane for the DevLab ecosystem.",
    COL_PRODUCT: "Product Fleet",
    COL_PLATFORM: "Platform & Specs",
    COL_LEGAL: "Legal & Trust",
    DISCLAIMER: "DevLab Portal is engineered by Yuva DevLab. All rights reserved.",
    COPYRIGHT: "© 2026 Yuva DevLab. MIT Licensed.",
  },
  PAGES: MARKETING_PAGES_COPY,
} as const;
