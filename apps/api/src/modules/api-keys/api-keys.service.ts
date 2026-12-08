/**
 * @file apps/api/src/modules/api-keys/api-keys.service.ts
 * @description Manages generation, SHA-256 storage, Redis caching, and verification of scoped API keys.
 * @module @devlab/portal-api/api-keys
 */

import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import crypto from "node:crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { CreateApiKeyDto } from "./dto/api-key.dto";
import {
  AuditAction,
  AuditTargetType,
  RedisKeyPrefix,
  TokenPrefix,
  UserRole,
} from "../../common/constants/enums";
import { API_KEY_ERRORS } from "../../common/constants/messages";
import { isValidUuid } from "@yuva-devlab/regex";
import { Logger } from "@yuva-devlab/logger";
import { API_KEY_PUBLIC_SELECT, assertCanManageApiKey } from "./api-keys.helpers";

@Injectable()
export class ApiKeysService {
  private readonly logger = new Logger("ApiKeysService");

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Generates a new high-entropy API key, stores SHA-256 hash, and returns raw key once.
   */
  async createApiKey(
    userId: string,
    dto: CreateApiKeyDto,
    actor?: { sub: string; role?: string; tenant_id?: string },
  ) {
    const start = Date.now();
    this.logger.info(
      `[createApiKey] Creating API key "${dto.name}" for app="${dto.appId}" by user=${userId}`,
    );
    const app = await this.prisma.registeredApp.findFirst({
      where: isValidUuid(dto.appId)
        ? { OR: [{ id: dto.appId }, { appId: dto.appId }] }
        : { appId: dto.appId },
    });

    if (!app) {
      this.logger.warn(`[createApiKey] Registered app '${dto.appId}' not found`);
      throw new NotFoundException(`Registered app '${dto.appId}' not found`);
    }

    if (
      actor &&
      actor.role !== UserRole.SUPER_ADMIN &&
      (!app.tenantId || app.tenantId !== actor.tenant_id)
    ) {
      throw new ForbiddenException(`Access denied for application '${dto.appId}'`);
    }

    const randomEntropy = crypto.randomBytes(32).toString("hex");
    const rawKey = `dlk_${randomEntropy}`;
    const keyPrefix = `dlk_${randomEntropy.slice(0, 8)}...`;
    const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");

    const record = await this.prisma.apiKey.create({
      data: {
        name: dto.name,
        keyPrefix,
        keyHash,
        appId: app.id,
        userId,
        scopes: dto.scopes,
        rateLimitRpm: dto.rateLimitRpm ?? 600,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.API_KEY_CREATED,
        actorId: userId,
        targetType: AuditTargetType.API_KEY,
        targetId: record.id,
        metadata: { name: record.name, appId: app.appId, scopes: record.scopes },
      },
    });

    const duration = Date.now() - start;
    this.logger.info(
      `[createApiKey] API key '${record.name}' created for app '${app.name}' (${duration}ms)`,
    );

    return {
      ...record,
      rawKey,
    };
  }

  /**
   * Retrieves all non-revoked API keys, optionally filtered by application.
   */
  async listApiKeys(appId?: string, user?: { sub: string; role?: string; tenant_id?: string }) {
    this.logger.info(
      `[listApiKeys] Listing API keys (appId=${appId || "all"}, actor=${user?.sub})`,
    );
    const isSuperAdmin = user?.role === UserRole.SUPER_ADMIN;
    const isAdmin = user?.role === UserRole.ADMIN;
    const tenantId = user?.tenant_id;
    const userId = user?.sub;

    const where: Prisma.ApiKeyWhereInput = {
      isRevoked: false,
      ...(appId ? { app: { OR: [{ id: appId }, { appId }] } } : {}),
    };

    if (!isSuperAdmin) {
      if (isAdmin && tenantId) {
        where.user = { tenantId };
      } else if (userId) {
        where.userId = userId;
      } else {
        return [];
      }
    }

    const keys = await this.prisma.apiKey.findMany({
      where,
      select: API_KEY_PUBLIC_SELECT,
      orderBy: { createdAt: "desc" },
    });
    this.logger.info(`[listApiKeys] Found ${keys.length} API key(s)`);
    return keys;
  }

  /**
   * Revokes an existing API key and evicts any active cache.
   */
  async revokeApiKey(id: string, actorId: string, user?: { role?: string; tenant_id?: string }) {
    this.logger.info(`[revokeApiKey] Revoking key "${id}" by actor=${actorId}`);
    const key = await this.prisma.apiKey.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!key) {
      this.logger.warn(`[revokeApiKey] API key '${id}' not found`);
      throw new NotFoundException(`API key '${id}' not found`);
    }

    assertCanManageApiKey(key, actorId, user, "revoke");

    const updated = await this.prisma.apiKey.update({
      where: { id },
      data: { isRevoked: true },
    });

    if (this.redis.isAvailable()) {
      try {
        await this.redis.getClient().del(`${RedisKeyPrefix.API_KEY}${key.keyHash}`);
      } catch (err) {
        this.logger.warn(
          `[revokeApiKey] Redis cache invalidation skipped: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    await this.prisma.auditLog.create({
      data: {
        action: AuditAction.API_KEY_REVOKED,
        actorId,
        targetType: AuditTargetType.API_KEY,
        targetId: id,
        metadata: { name: key.name },
      },
    });

    this.logger.info(`[revokeApiKey] Revoked API key '${key.name}' (${id})`);
    return updated;
  }

  /**
   * Validates raw API key with Redis caching layer.
   */
  async validateApiKey(rawKey: string) {
    if (!rawKey || !rawKey.startsWith(TokenPrefix.API_KEY)) {
      return { valid: false, reason: API_KEY_ERRORS.MALFORMED_API_KEY };
    }

    const keyHash = crypto.createHash("sha256").update(rawKey.trim()).digest("hex");
    const cacheKey = `${RedisKeyPrefix.API_KEY}${keyHash}`;

    if (this.redis.isAvailable()) {
      try {
        const cached = await this.redis.getClient().get(cacheKey);
        if (cached) {
          this.logger.info(`[validateApiKey] Cache hit for key hash ${keyHash.slice(0, 8)}`);
          return JSON.parse(cached);
        }
      } catch (err) {
        this.logger.warn(
          `[validateApiKey] Redis cache read skipped, falling back to DB: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    const record = await this.prisma.apiKey.findUnique({
      where: { keyHash },
      include: { app: true },
    });

    if (!record) {
      this.logger.warn("[validateApiKey] API key not found");
      return { valid: false, reason: API_KEY_ERRORS.API_KEY_NOT_FOUND };
    }

    if (record.isRevoked) {
      this.logger.warn(`[validateApiKey] API key "${record.id}" has been revoked`);
      return { valid: false, reason: API_KEY_ERRORS.API_KEY_REVOKED };
    }

    if (record.expiresAt && new Date() > record.expiresAt) {
      this.logger.warn(`[validateApiKey] API key "${record.id}" expired`);
      return { valid: false, reason: API_KEY_ERRORS.API_KEY_EXPIRED };
    }

    if (!record.app.isActive) {
      this.logger.warn(`[validateApiKey] App "${record.app.name}" deactivated`);
      return { valid: false, reason: `Target app '${record.app.name}' is currently deactivated` };
    }

    void this.prisma.apiKey.update({
      where: { id: record.id },
      data: { lastUsedAt: new Date() },
    });

    const result = {
      valid: true,
      keyId: record.id,
      name: record.name,
      appId: record.app.appId,
      appName: record.app.name,
      tenantId: record.app.tenantId ?? null,
      scopes: record.scopes,
      rateLimitRpm: record.rateLimitRpm,
    };

    if (this.redis.isAvailable()) {
      try {
        await this.redis.getClient().set(cacheKey, JSON.stringify(result), "EX", 300);
      } catch (err) {
        this.logger.warn(
          `[validateApiKey] Redis cache write skipped: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }
    this.logger.info(
      `[validateApiKey] Validated key "${record.name}" for app "${record.app.name}"`,
    );

    return result;
  }

  /**
   * Rotates an active API key: revokes the previous key and issues a replacement with the same metadata.
   */
  async rotateApiKey(
    id: string,
    actorId: string,
    user?: { sub: string; role?: string; tenant_id?: string },
  ) {
    const existing = await this.prisma.apiKey.findUnique({
      where: { id },
      include: { app: { select: { appId: true } }, user: { select: { tenantId: true } } },
    });
    if (!existing) {
      throw new NotFoundException(`API key '${id}' not found`);
    }
    assertCanManageApiKey(existing, actorId, user, "rotate");

    await this.revokeApiKey(id, actorId, user);
    return this.createApiKey(
      actorId,
      {
        name: existing.name,
        appId: existing.app.appId,
        scopes: existing.scopes,
        rateLimitRpm: existing.rateLimitRpm,
        expiresAt: existing.expiresAt?.toISOString(),
      },
      user,
    );
  }
}
