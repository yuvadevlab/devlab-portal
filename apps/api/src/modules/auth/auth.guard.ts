/**
 * @file apps/api/src/modules/auth/auth.guard.ts
 * @description NestJS guard verifying RS256 JWT tokens on protected endpoints.
 * @module @devlab/portal-api/auth
 */

import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { KeypairService } from "./keys/keypair.service";
import { updateCorrelationContext } from "@yuva-devlab/logger";
import { AuthScheme, JwtTokenType, NestContextType } from "../../common/constants/enums";
import { AUTH_ERRORS } from "../../common/constants/messages";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly keypairService: KeypairService) {}

  /**
   * Verifies Authorization Bearer header against RS256 keypair.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = this.getRequest(context);
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith(`${AuthScheme.BEARER} `)) {
      throw new UnauthorizedException(AUTH_ERRORS.MISSING_BEARER_TOKEN);
    }

    const token = authHeader.substring(7).trim();
    try {
      const { payload } = await this.keypairService.verifyJwt(token);
      if (payload.type && payload.type !== JwtTokenType.USER_SESSION) {
        throw new UnauthorizedException(AUTH_ERRORS.USER_SESSION_REQUIRED);
      }
      request.user = payload;

      updateCorrelationContext({
        userId: (payload.sub as string) || (payload.id as string) || undefined,
        tenantId: (payload.tenant_id as string) || undefined,
      });

      return true;
    } catch {
      throw new UnauthorizedException(AUTH_ERRORS.INVALID_OR_EXPIRED_TOKEN);
    }
  }

  private getRequest(context: ExecutionContext) {
    if (context.getType() === NestContextType.HTTP) {
      return context.switchToHttp().getRequest();
    }
    // GraphQL context support
    const ctx = context.getArgs()[2];
    return ctx?.req || context.switchToHttp().getRequest();
  }
}
