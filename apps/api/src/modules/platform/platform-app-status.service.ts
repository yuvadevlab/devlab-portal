/**
 * @file apps/api/src/modules/platform/platform-app-status.service.ts
 * @description Evaluates operational lifecycle and kill-switch status for registered ecosystem applications.
 * @module @devlab/portal-api/platform
 */

import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { Logger } from "@yuva-devlab/logger";
import { resolveBrandColorTokens, sanitizeIconUrl } from "./platform-app-branding.helper";

/**
 * UUID validation regex for PostgreSQL UUID columns.
 */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Operational application lifecycle status response.
 */
export interface AppLifecycleStatusResponse {
  readonly appId: string;
  readonly name: string;
  readonly status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  readonly isActive: boolean;
  readonly maintenanceNote: string | null;
  readonly environment: string;
}

/**
 * Dynamic application branding payload served to Portal SSO auth pages.
 */
export interface AppBrandingResponse {
  readonly appId: string;
  readonly slug: string;
  readonly name: string;
  readonly iconUrl: string | null;
  readonly themeColor: string | null;
  readonly primaryColor: string | null;
  readonly primaryForeground: string | null;
  readonly tenantName: string | null;
}

@Injectable()
export class PlatformAppStatusService {
  private readonly logger = new Logger("PlatformAppStatusService");

  constructor(private readonly prisma: PrismaService) {}

  private async findRegisteredApp(idOrAppId: string) {
    const raw = idOrAppId.trim();
    const normalized = raw.toLowerCase();
    const bare = normalized.replace(/^devlab-/, "");
    const compactAiId = bare.replace(/^([a-z]+)-ai$/, "$1ai");
    const hyphenatedAiId = bare.replace(/^([a-z]+)ai$/, "$1-ai");
    const candidates = new Set([
      normalized,
      bare,
      `devlab-${bare}`,
      compactAiId,
      hyphenatedAiId,
      `devlab-${compactAiId}`,
      `devlab-${hyphenatedAiId}`,
    ]);
    const orConditions: Array<{ id?: string; appId?: string; slug?: string }> = [
      ...Array.from(candidates).flatMap((candidate) => [{ appId: candidate }, { slug: candidate }]),
    ];

    if (UUID_REGEX.test(raw)) {
      orConditions.push({ id: raw });
    }

    const app = await this.prisma.registeredApp.findFirst({
      where: { OR: orConditions },
      include: { tenant: { select: { name: true } } },
    });

    if (!app) {
      this.logger.warn(`Application "${idOrAppId}" not registered in platform catalog`);
      throw new NotFoundException(`Application "${idOrAppId}" not registered`);
    }

    return app;
  }

  /**
   * Retrieves operational kill-switch and lifecycle status for an application.
   */
  async getAppStatus(idOrAppId: string): Promise<AppLifecycleStatusResponse> {
    this.logger.debug(`Resolving platform app status for query: "${idOrAppId}"`);
    const app = await this.findRegisteredApp(idOrAppId);
    const status = !app.isActive ? (app.maintenanceNote ? "MAINTENANCE" : "INACTIVE") : "ACTIVE";

    return {
      appId: app.appId,
      name: app.name,
      status,
      isActive: app.isActive,
      maintenanceNote: app.maintenanceNote,
      environment: app.environment,
    };
  }

  /**
   * Retrieves sanitized dynamic branding tokens for an application from the registry.
   */
  async getAppBranding(idOrAppId: string): Promise<AppBrandingResponse> {
    this.logger.debug(`Resolving platform app branding for query: "${idOrAppId}"`);
    const app = await this.findRegisteredApp(idOrAppId);
    const tokens = resolveBrandColorTokens(app.themeColor);

    return {
      appId: app.appId,
      slug: app.slug,
      name: app.name,
      iconUrl: sanitizeIconUrl(app.iconUrl),
      themeColor: app.themeColor,
      primaryColor: tokens?.primaryColor ?? null,
      primaryForeground: tokens?.primaryForeground ?? null,
      tenantName: app.tenant?.name ?? null,
    };
  }
}
