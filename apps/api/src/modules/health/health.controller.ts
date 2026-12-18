/**
 * @file apps/api/src/modules/health/health.controller.ts
 * @description Health probe controller providing dual liveness and readiness routes (/health & /api/v1/health).
 * @module @devlab/portal-api/health
 */

import { Controller, Get, HttpCode, HttpStatus, Query } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { API_VERSION, BUILD_METADATA } from "../../common/constants/version";
import { API_CONTROLLER_ROUTES } from "../../common/constants/routes";
import { DatabaseProbeStatus, HealthCheckStatus } from "../../common/constants/enums";
import { Logger } from "@yuva-devlab/logger";

@Controller()
export class HealthController {
  private readonly logger = new Logger("HealthController");

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Universal health probe supporting both /health and /api/v1/health endpoints.
   */
  @Get(API_CONTROLLER_ROUTES.HEALTH.PATHS)
  @HttpCode(HttpStatus.OK)
  async getHealth(@Query("deep") deep?: string) {
    let dbStatus = "skipped";
    if (deep === "true") {
      dbStatus = DatabaseProbeStatus.CONNECTED;
      try {
        await this.prisma.$queryRaw`SELECT 1`;
      } catch (err) {
        this.logger.error("Database health check probe failed", err);
        dbStatus = DatabaseProbeStatus.UNREACHABLE;
      }
    }

    return {
      status:
        dbStatus === DatabaseProbeStatus.UNREACHABLE
          ? HealthCheckStatus.DEGRADED
          : HealthCheckStatus.OK,
      service: "devlab-portal-api",
      version: API_VERSION,
      build: BUILD_METADATA,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: dbStatus,
      },
    };
  }
}
