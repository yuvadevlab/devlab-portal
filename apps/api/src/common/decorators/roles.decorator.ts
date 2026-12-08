/**
 * @file apps/api/src/common/decorators/roles.decorator.ts
 * @description Metadata decorator declaring required UserRole values for Portal REST and GraphQL handlers.
 * @module @devlab/portal-api/common
 */

import { SetMetadata } from "@nestjs/common";
import type { UserRole } from "../constants/enums";

export const ROLES_KEY = "roles";

/** Restricts endpoint access to users holding one of the specified roles. */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
