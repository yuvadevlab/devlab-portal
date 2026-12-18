/**
 * @file apps/api/src/modules/apps/apps-health.service.ts
 * @description Background application health polling service with Redis & in-memory caching.
 * @module @devlab/portal-api/apps
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { Logger } from "@yuva-devlab/logger";
import { HEALTH_PROBE_CONFIG } from "../../common/constants/timings";
import { probeAppHealth, AppHealthResult } from "./apps-health-checker";

@Injectable()
export class AppsHealthService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger("AppsHealthService");
  private readonly cache = new Map<string, { result: AppHealthResult; cachedAt: number }>();
  private timer: NodeJS.Timeout | null = null;
  private isPolling = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Starts background health check polling only when explicitly enabled.
   * Disabled by default so serverless/Neon compute can scale to zero during idle periods.
   */
  onModuleInit(): void {
    if (process.env.ENABLE_BACKGROUND_HEALTH_POLLER === "true") {
      setTimeout(() => void this.poll(), HEALTH_PROBE_CONFIG.INITIAL_POLL_DELAY_MS);
      this.timer = setInterval(() => void this.poll(), HEALTH_PROBE_CONFIG.POLL_INTERVAL_MS);
      this.logger.info(
        `Background health poller started (${HEALTH_PROBE_CONFIG.POLL_INTERVAL_MS}ms interval)`,
      );
    } else {
      this.logger.info("Background health poller disabled (on-demand + Redis cached)");
    }
  }

  /**
   * Cleans up background interval timer on module teardown.
   */
  onModuleDestroy(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /**
   * Runs one full health evaluation sweep across all active registered apps.
   */
  async poll(): Promise<void> {
    if (this.isPolling) return;
    this.isPolling = true;
    try {
      const apps = await this.prisma.registeredApp.findMany({
        where: { isActive: true },
        select: { id: true, appId: true, isActive: true, healthUrl: true },
      });

      await Promise.all(
        apps.map(async (app) => {
          const result = await probeAppHealth(app);
          const entry = { result, cachedAt: Date.now() };
          this.cache.set(app.id, entry);
          this.cache.set(app.appId, entry);

          if (this.redis.isAvailable()) {
            try {
              await this.redis
                .getClient()
                .set(
                  `app:health:${app.appId}`,
                  JSON.stringify(result),
                  "EX",
                  HEALTH_PROBE_CONFIG.REDIS_CACHE_TTL_SECONDS,
                );
            } catch (err) {
              this.logger.warn(
                `Redis cache write failed for ${app.appId}: ${(err as Error).message}`,
              );
            }
          }
        }),
      );
    } catch (err) {
      this.logger.warn(`Health polling sweep failed: ${(err as Error).message}`);
    } finally {
      this.isPolling = false;
    }
  }

  /**
   * Returns cached health for an app, falling back to Redis or live probe.
   */
  async getHealth(app: {
    id: string;
    appId: string;
    isActive: boolean;
    healthUrl?: string | null;
  }): Promise<AppHealthResult> {
    const now = Date.now();
    const cached = this.cache.get(app.id) || this.cache.get(app.appId);
    if (cached && now - cached.cachedAt < HEALTH_PROBE_CONFIG.MEMORY_CACHE_TTL_MS) {
      return cached.result;
    }

    if (this.redis.isAvailable()) {
      try {
        const raw = await this.redis.getClient().get(`app:health:${app.appId}`);
        if (raw) {
          const parsed = JSON.parse(raw) as AppHealthResult;
          const entry = { result: parsed, cachedAt: now };
          this.cache.set(app.id, entry);
          this.cache.set(app.appId, entry);
          return parsed;
        }
      } catch {
        // Fall back to live probe
      }
    }

    const fresh = await probeAppHealth(app);
    const entry = { result: fresh, cachedAt: now };
    this.cache.set(app.id, entry);
    this.cache.set(app.appId, entry);
    if (this.redis.isAvailable()) {
      void this.redis
        .getClient()
        .set(
          `app:health:${app.appId}`,
          JSON.stringify(fresh),
          "EX",
          HEALTH_PROBE_CONFIG.REDIS_CACHE_TTL_SECONDS,
        )
        .catch(() => {});
    }
    return fresh;
  }
}
