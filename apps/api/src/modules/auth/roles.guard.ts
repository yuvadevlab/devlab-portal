/**
 * @file apps/api/src/modules/auth/roles.guard.ts
 * @description NestJS guard enforcing @Roles(...) metadata on HTTP and GraphQL requests.
 * @module @devlab/portal-api/auth
 */

import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { UserRole } from "../../common/constants/enums";
import { ROLES_KEY } from "../../common/decorators/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = this.getRequest(context);
    const role = request?.user?.role as UserRole | undefined;
    if (!role || !requiredRoles.includes(role)) {
      throw new ForbiddenException("Insufficient permissions for this operation");
    }
    return true;
  }

  private getRequest(context: ExecutionContext) {
    if (context.getType() === "http") {
      return context.switchToHttp().getRequest();
    }
    const ctx = context.getArgs()[2];
    return ctx?.req || context.switchToHttp().getRequest();
  }
}
