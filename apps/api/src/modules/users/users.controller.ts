/**
 * @file apps/api/src/modules/users/users.controller.ts
 * @description REST endpoints for team member querying and invitations.
 * @module @devlab/portal-api/users
 */

import {
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { API_CONTROLLER_ROUTES } from "../../common/constants/routes";
import { AuthGuard } from "../auth/auth.guard";
import { CreateUserDto, UpdateUserDto } from "./dto/user.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Logger } from "@yuva-devlab/logger";

@Controller(API_CONTROLLER_ROUTES.USERS.BASE)
export class UsersController {
  private readonly logger = new Logger("UsersController");

  constructor(private readonly usersService: UsersService) {}

  /**
   * Lists all users in the organization.
   */
  @Get()
  @UseGuards(AuthGuard)
  async listUsers(@CurrentUser() user: { sub: string; role?: string; tenant_id?: string }) {
    this.logger.info(`[listUsers] Fetching user list for actor=${user?.sub}`);
    return this.usersService.listUsers(user);
  }

  /**
   * Invites a new team member.
   */
  @Post()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() dto: CreateUserDto,
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
  ) {
    if (!user?.sub) {
      throw new UnauthorizedException("Authenticated user identifier is required");
    }
    this.logger.info(`[createUser] Inviting user "${dto.email}" by actor=${user.sub}`);
    return this.usersService.createUser(dto, user);
  }

  /**
   * Updates an existing team member's role, allowedApps, or active status (tenant-scoped).
   */
  @Patch(":id")
  @UseGuards(AuthGuard)
  async updateUser(
    @Param("id") id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
  ) {
    if (!user?.sub) {
      throw new UnauthorizedException("Authenticated user identifier is required");
    }
    this.logger.info(`[updateUser] Updating user "${id}" by actor=${user.sub}`);
    return this.usersService.updateUser(id, dto, user);
  }

  /**
   * Removes a team member from the organization (tenant-scoped, self-deletion forbidden).
   */
  @Delete(":id")
  @UseGuards(AuthGuard)
  async removeUser(
    @Param("id") id: string,
    @CurrentUser() user: { sub: string; role?: string; tenant_id?: string },
  ) {
    if (!user?.sub) {
      throw new UnauthorizedException("Authenticated user identifier is required");
    }
    this.logger.info(`[removeUser] Removing user "${id}" by actor=${user.sub}`);
    return this.usersService.removeUser(id, user);
  }
}
