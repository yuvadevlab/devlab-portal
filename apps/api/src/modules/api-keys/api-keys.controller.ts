/**
 * @file apps/api/src/modules/api-keys/api-keys.controller.ts
 * @description REST endpoints for API key creation, listing, revocation, and high-speed validation.
 * @module @devlab/portal-api/api-keys
 */

import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { UserRole } from "../../common/constants/enums";
import { API_CONTROLLER_ROUTES } from "../../common/constants/routes";
import { ThrottlerGuard, Throttle } from "@nestjs/throttler";
import { ApiKeysService } from "./api-keys.service";
import { AuthGuard } from "../auth/auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { CreateApiKeyDto } from "./dto/api-key.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Logger } from "@yuva-devlab/logger";

@Controller(API_CONTROLLER_ROUTES.API_KEYS.BASE)
export class ApiKeysController {
  private readonly logger = new Logger("ApiKeysController");

  constructor(private readonly apiKeysService: ApiKeysService) {}

  /**
   * Generates a new scoped API key for the target application.
   */
  @Post()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async createApiKey(
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
    @Body() dto: CreateApiKeyDto,
  ) {
    this.logger.info(
      `[createApiKey] Generating key "${dto.name}" for app="${dto.appId}" by actor=${user?.sub}`,
    );
    return this.apiKeysService.createApiKey(user.sub, dto, user);
  }

  /**
   * Lists all scoped API keys with prefix preview.
   */
  @Get()
  @UseGuards(AuthGuard)
  async listApiKeys(
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
    @Query("app_id") appId?: string,
  ) {
    this.logger.info(
      `[listApiKeys] Listing API keys for actor=${user?.sub} (appId=${appId || "all"})`,
    );
    return this.apiKeysService.listApiKeys(appId, user);
  }

  /**
   * Revokes an active API key immediately.
   */
  @Delete(":id")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async revokeApiKey(
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
    @Param("id") id: string,
  ) {
    this.logger.info(`[revokeApiKey] Revoking key "${id}" by actor=${user?.sub}`);
    return this.apiKeysService.revokeApiKey(id, user.sub, user);
  }

  /**
   * Rotates an active API key (revokes the old key and issues a replacement).
   */
  @Post(":id/rotate")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  async rotateApiKey(
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
    @Param("id") id: string,
  ) {
    this.logger.info(`[rotateApiKey] Rotating key "${id}" by actor=${user?.sub}`);
    return this.apiKeysService.rotateApiKey(id, user.sub, user);
  }

  /**
   * Validates an API key from Authorization header or query parameter.
   */
  @Get("validate")
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  async validateApiKey(
    @Headers("authorization") authHeader?: string,
    @Query("key") queryKey?: string,
  ) {
    this.logger.info("[validateApiKey] Validating inbound machine key");
    const rawKey = authHeader?.startsWith("Bearer ")
      ? authHeader.substring(7).trim()
      : queryKey || "";
    return this.apiKeysService.validateApiKey(rawKey);
  }
}
