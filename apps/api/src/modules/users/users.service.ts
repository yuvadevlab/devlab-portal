/**
 * @file apps/api/src/modules/users/users.service.ts
 * @description User management and RBAC service.
 * @module @devlab/portal-api/users
 */

import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PrismaService } from "../../prisma/prisma.service";
import crypto from "crypto";
import { CreateUserDto, UpdateUserDto, UserRoleEnum } from "./dto/user.dto";
import { UserRole, AuditAction, AuditTargetType } from "../../common/constants/enums";
import { buildResetPasswordUrl } from "../../common/constants/routes";
import { RedisService } from "../redis/redis.service";
import { Logger } from "@yuva-devlab/logger";

@Injectable()
export class UsersService {
  private readonly logger = new Logger("UsersService");

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Retrieves all users for team management.
   */
  async listUsers(user?: { sub: string; role?: string; tenant_id?: string }) {
    const isSuperAdmin = user?.role === UserRole.SUPER_ADMIN;
    const tenantId = user?.tenant_id;
    this.logger.info(
      `[listUsers] Querying users for actor=${user?.sub} (tenant=${tenantId || "all"})`,
    );

    const where: Prisma.UserWhereInput = {};
    if (!isSuperAdmin) {
      if (tenantId) {
        where.tenantId = tenantId;
      } else if (user?.sub) {
        where.id = user.sub;
      } else {
        return [];
      }
    }

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        allowedApps: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
    this.logger.info(`[listUsers] Found ${users.length} user(s)`);
    return users;
  }

  /**
   * Creates or invites a new team member.
   */
  async createUser(dto: CreateUserDto, actor: { sub: string; role?: string; tenant_id?: string }) {
    const start = Date.now();
    this.logger.info(
      `[createUser] Inviting user "${dto.email}" (role=${dto.role}) by actor=${actor.sub}`,
    );
    const isSuperAdmin = actor.role === UserRole.SUPER_ADMIN;
    const isAdmin = actor.role === UserRole.ADMIN;
    if (!isSuperAdmin && !isAdmin) {
      this.logger.warn(`[createUser] Forbidden invite attempt by non-admin actor=${actor.sub}`);
      throw new ForbiddenException("Only organization administrators can invite new members");
    }

    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      this.logger.warn(`[createUser] User with email "${dto.email}" already exists`);
      throw new ConflictException(`User with email "${dto.email}" already exists`);
    }

    const tempPassword = "DevLab@TempPassword2026!";
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    let targetTenantId: string | null = actor.tenant_id ?? null;
    if (isSuperAdmin && dto.createIsolatedTenant) {
      const slugBase = dto.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32);
      const uniqueSuffix = crypto.randomBytes(3).toString("hex");
      const tenant = await this.prisma.tenant.create({
        data: {
          name: `${dto.name.trim()} Workspace`,
          slug: `${slugBase || "tenant"}-${uniqueSuffix}`,
        },
        select: { id: true },
      });
      targetTenantId = tenant.id;
    } else if (isSuperAdmin && dto.tenantId) {
      targetTenantId = dto.tenantId;
    }

    const user = await this.prisma.user.create({
      data: {
        email: dto.email.toLowerCase().trim(),
        name: dto.name,
        role:
          (dto.role as unknown as UserRoleEnum) || (UserRole.DEVELOPER as unknown as UserRoleEnum),
        passwordHash,
        isActive: true,
        allowedApps: dto.allowedApps ?? [],
        tenantId: targetTenantId,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        allowedApps: true,
        tenantId: true,
        isActive: true,
        createdAt: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.USER_INVITED,
        actorId: actor.sub,
        targetType: AuditTargetType.USER,
        targetId: user.id,
        metadata: { email: user.email, role: user.role, tenantId: targetTenantId },
      },
    });

    const inviteToken = crypto.randomBytes(32).toString("hex");
    await this.redis.getClient().set(`auth:reset:${inviteToken}`, user.id, "EX", 86400 * 7);
    const inviteUrl = buildResetPasswordUrl({ token: inviteToken, welcome: true });

    const duration = Date.now() - start;
    this.logger.info(
      `[createUser] User "${user.email}" created (${user.role}) in tenant "${targetTenantId ?? "none"}" (${duration}ms)`,
    );

    return {
      ...user,
      inviteToken,
      inviteUrl,
    };
  }

  /**
   * Updates an existing user's role, allowedApps, or active status within the caller's tenant.
   */
  async updateUser(
    id: string,
    dto: UpdateUserDto,
    actor: { sub: string; role?: string; tenant_id?: string },
  ) {
    const isSuperAdmin = actor.role === UserRole.SUPER_ADMIN;
    const isAdmin = actor.role === UserRole.ADMIN;
    if (!isSuperAdmin && !isAdmin) {
      throw new ForbiddenException("Only organization administrators can update member access");
    }

    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`User "${id}" not found`);
    }

    if (!isSuperAdmin && existing.tenantId !== actor.tenant_id) {
      throw new ForbiddenException("Cannot modify users outside your organization tenant");
    }

    if (!isSuperAdmin && dto.role === UserRoleEnum.SUPER_ADMIN) {
      throw new ForbiddenException("Only a super_admin can assign the super_admin role");
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.role !== undefined ? { role: dto.role as unknown as UserRoleEnum } : {}),
        ...(dto.allowedApps !== undefined ? { allowedApps: dto.allowedApps } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        allowedApps: true,
        isActive: true,
        createdAt: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.USER_UPDATED,
        actorId: actor.sub,
        targetType: AuditTargetType.USER,
        targetId: updated.id,
        metadata: JSON.parse(
          JSON.stringify({
            email: updated.email,
            role: updated.role,
            allowedApps: updated.allowedApps,
            isActive: updated.isActive,
          }),
        ),
      },
    });

    this.logger.info(`[updateUser] Updated user "${updated.email}" (${updated.id})`);
    return updated;
  }
}
