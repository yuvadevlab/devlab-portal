/**
 * @file apps/api/src/modules/access-requests/access-requests.controller.ts
 * @description Public submission endpoint (rate-limited + honeypot) and admin moderation endpoints
 * for centralized early-access requests across the DevLab ecosystem.
 * @module @devlab/portal-api/access-requests
 */

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request } from "express";
import { API_CONTROLLER_ROUTES } from "../../common/constants/routes";
import { AccessRequestStatus, UserRole } from "../../common/constants/enums";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { AuthGuard } from "../auth/auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { AccessRequestsService, type SubmitAccessRequestInput } from "./access-requests.service";

@Controller(API_CONTROLLER_ROUTES.ACCESS_REQUESTS.BASE)
export class AccessRequestsController {
  constructor(private readonly accessRequestsService: AccessRequestsService) {}

  @Post()
  @Throttle({ auth: { limit: 5, ttl: 60_000 } })
  async submit(@Body() body: SubmitAccessRequestInput, @Req() req: Request) {
    const forwarded = req.headers["x-forwarded-for"];
    const sourceIp =
      (typeof forwarded === "string" ? forwarded.split(",")[0]?.trim() : undefined) ||
      req.ip ||
      undefined;

    return this.accessRequestsService.submit({ ...body, sourceIp });
  }

  @Get()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async list(@Query("appId") appId?: string, @Query("status") status?: string) {
    const parsedStatus = parseStatus(status);
    return this.accessRequestsService.list({ appId, status: parsedStatus });
  }

  @Patch(API_CONTROLLER_ROUTES.ACCESS_REQUESTS.BY_ID)
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
  async review(
    @Param("id") id: string,
    @Body() body: { status?: string },
    @CurrentUser() user: { sub: string },
  ) {
    const status = parseStatus(body?.status);
    if (!status || status === AccessRequestStatus.PENDING) {
      throw new BadRequestException("status must be APPROVED or REJECTED");
    }
    return this.accessRequestsService.review({ id, status, reviewerId: user.sub });
  }
}

function parseStatus(raw?: string): AccessRequestStatus | undefined {
  if (!raw) return undefined;
  const upper = raw.trim().toUpperCase();
  if (
    upper === AccessRequestStatus.PENDING ||
    upper === AccessRequestStatus.APPROVED ||
    upper === AccessRequestStatus.REJECTED
  ) {
    return upper;
  }
  throw new BadRequestException(`Invalid access request status: ${raw}`);
}
