/**
 * @file apps/api/src/modules/apps/apps-studio-sync.helper.ts
 * @description Fire-and-forget sync helper pushing RegisteredApp lifecycle updates to DevLab AI Studio.
 * @module @devlab/portal-api/apps
 */

import type { Logger } from "@yuva-devlab/logger";
import type { KeypairService } from "../auth/keys/keypair.service";
import { UserRole } from "../../common/constants/enums";

const STUDIO_SYNC_TIMEOUT_MS = 4000;
const DEFAULT_LOCAL_STUDIO_API_URL = "http://localhost:4002";
const PORTAL_SYNC_EMAIL = "portal-sync@yuvadevlab.com";

export interface SyncableRegisteredApp {
  slug: string;
  name: string;
  isActive: boolean;
  tenantId: string | null;
}

/**
 * Resolves the target AI Studio API base URL when sync is enabled.
 */
function resolveAiStudioApiUrl(): string | null {
  const configured = process.env.AI_STUDIO_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.NODE_ENV !== "production") {
    return DEFAULT_LOCAL_STUDIO_API_URL;
  }
  return null;
}

/**
 * Pushes a RegisteredApp create/update/status change to DevLab AI Studio's idempotent sync endpoint.
 * Never throws so Portal mutations remain resilient if AI Studio is offline.
 */
export async function syncAppToAiStudio(
  app: SyncableRegisteredApp,
  keypairService: KeypairService,
  logger: Logger,
): Promise<void> {
  const studioUrl = resolveAiStudioApiUrl();
  if (!studioUrl) return;

  try {
    const token = await keypairService.signJwt(
      {
        role: UserRole.SUPER_ADMIN,
        email: PORTAL_SYNC_EMAIL,
      },
      {
        expiresIn: "5m",
        subject: "devlab-portal",
        audience: "devlab-ai-studio",
      },
    );

    const response = await fetch(`${studioUrl}/api/v1/apps/sync`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        slug: app.slug,
        name: app.name,
        ownerEmail: PORTAL_SYNC_EMAIL,
        isActive: app.isActive,
        tenantId: app.tenantId,
      }),
      signal: AbortSignal.timeout(STUDIO_SYNC_TIMEOUT_MS),
    });

    if (!response.ok) {
      logger.warn(
        `[syncAppToAiStudio] AI Studio sync failed for "${app.slug}" (${response.status})`,
      );
    }
  } catch (err) {
    logger.warn(
      `[syncAppToAiStudio] AI Studio sync skipped for "${app.slug}": ${(err as Error).message}`,
    );
  }
}
