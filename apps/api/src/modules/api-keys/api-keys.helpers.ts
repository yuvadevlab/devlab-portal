/**
 * @file apps/api/src/modules/api-keys/api-keys.helpers.ts
 * @description Shared RBAC & tenant ownership assertion helper for API key management.
 */

import { ForbiddenException } from "@nestjs/common";
import { UserRole } from "../../common/constants/enums";

/** Safe Prisma `select` projection that never returns `keyHash` to callers. */
export const API_KEY_PUBLIC_SELECT = {
  id: true,
  name: true,
  keyPrefix: true,
  appId: true,
  userId: true,
  scopes: true,
  rateLimitRpm: true,
  isRevoked: true,
  lastUsedAt: true,
  expiresAt: true,
  createdAt: true,
} as const;

/** Ensures the acting user is permitted to revoke or rotate the given API key. */
export function assertCanManageApiKey(
  key: { userId: string; user?: { tenantId: string | null } | null },
  actorId: string,
  user?: { sub?: string; role?: string; tenant_id?: string },
  actionLabel = "manage",
): void {
  const isSuperAdmin = user?.role === UserRole.SUPER_ADMIN;
  const isAdmin = user?.role === UserRole.ADMIN;
  const isOwner = key.userId === actorId;
  const isSameTenant = key.user?.tenantId === user?.tenant_id;

  if (!isSuperAdmin && !isOwner && !(isAdmin && isSameTenant)) {
    throw new ForbiddenException(`You do not have permission to ${actionLabel} this API key`);
  }
}
