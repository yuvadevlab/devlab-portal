/**
 * @file apps/api/src/modules/auth/oauth.service.ts
 * @description OAuth2 authorization code handler and PKCE token exchange service.
 * @module @devlab/portal-api/auth
 */

import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { KeypairService } from "./keys/keypair.service";
import { AuthorizeDto, TokenDto } from "./dto/auth.dto";
import { Logger } from "@yuva-devlab/logger";
import {
  UserRole,
  AppAccessScope,
  OAuthResponseType,
  PkceChallengeMethod,
  OAuthGrantType,
  AuthScheme,
  TokenPrefix,
  RedisKeyPrefix,
  QueryParamKey,
  JwtTokenType,
} from "../../common/constants/enums";
import { OIDC_SCOPES } from "../../common/constants/defaults";
import { OAUTH_ERRORS } from "../../common/constants/messages";
import { AUTH_CONFIG, CRYPTO_CONFIG, REDIS_TTL_SECONDS } from "../../common/constants/timings";
import { isValidUuid } from "@yuva-devlab/regex";

@Injectable()
export class OAuthService {
  private readonly logger = new Logger("OAuthService");

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly keypairService: KeypairService,
  ) {}

  /**
   * Generates authorization code for OIDC PKCE flow.
   */
  async authorize(dto: AuthorizeDto, userId: string) {
    if (dto.response_type !== OAuthResponseType.CODE) {
      throw new BadRequestException(OAUTH_ERRORS.UNSUPPORTED_RESPONSE_TYPE);
    }
    if (!dto.code_challenge) {
      throw new BadRequestException(OAUTH_ERRORS.PKCE_REQUIRED);
    }
    if (dto.code_challenge_method && dto.code_challenge_method !== PkceChallengeMethod.S256) {
      throw new BadRequestException(OAUTH_ERRORS.INVALID_CODE_CHALLENGE_METHOD);
    }
    if (!this.redis.isAvailable()) {
      throw new BadRequestException(OAUTH_ERRORS.AUTHORIZE_UNAVAILABLE);
    }

    const app = await this.prisma.registeredApp.findFirst({
      where: isValidUuid(dto.client_id)
        ? { OR: [{ appId: dto.client_id }, { id: dto.client_id }] }
        : { appId: dto.client_id },
    });

    if (!app || !app.isActive) {
      throw new NotFoundException(`Application ${dto.client_id} not found or inactive`);
    }

    const isAllowedCallback = app.callbackUrls.includes(dto.redirect_uri);
    if (!isAllowedCallback) {
      throw new BadRequestException(`Redirect URI ${dto.redirect_uri} is not registered`);
    }

    // Verify user identity and app-specific entitlements
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException(OAUTH_ERRORS.USER_NOT_FOUND_OR_INACTIVE);
    }

    // Super admins and administrators inherit global access across all ecosystem applications
    const isPrivileged = user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN;
    // Standard members must be explicitly assigned to the requesting app or have wildcard access
    const hasAppAccess =
      isPrivileged ||
      user.allowedApps.includes(app.appId) ||
      user.allowedApps.includes(AppAccessScope.ALL);

    if (!hasAppAccess) {
      this.logger.warn(
        `[authorize] Access denied for user ${user.id} (${user.email}) to app ${app.appId}`,
      );
      throw new ForbiddenException(
        `Access denied: You do not have permissions to access ${app.name || app.appId}. Contact your administrator.`,
      );
    }

    const code = `${TokenPrefix.OAUTH_CODE}${crypto.randomBytes(CRYPTO_CONFIG.OAUTH_AUTH_CODE_BYTES).toString("hex")}`;
    const codePayload = JSON.stringify({
      userId,
      appId: app.appId,
      redirectUri: dto.redirect_uri,
      codeChallenge: dto.code_challenge,
      codeChallengeMethod: dto.code_challenge_method || PkceChallengeMethod.S256,
    });

    await this.redis
      .getClient()
      .set(
        `${RedisKeyPrefix.OAUTH_CODE}${code}`,
        codePayload,
        "EX",
        REDIS_TTL_SECONDS.OAUTH_AUTH_CODE,
      );

    const redirect = new URL(dto.redirect_uri);
    redirect.searchParams.set(QueryParamKey.CODE, code);
    if (dto.state) {
      redirect.searchParams.set(QueryParamKey.STATE, dto.state);
    }

    return { code, redirectUrl: redirect.toString() };
  }

  /**
   * Exchanges authorization code or client credentials for RS256 tokens.
   */
  async exchangeToken(dto: TokenDto) {
    if (dto.grant_type === OAuthGrantType.AUTHORIZATION_CODE) {
      return this.handleAuthorizationCode(dto);
    }
    if (dto.grant_type === OAuthGrantType.CLIENT_CREDENTIALS) {
      return this.handleClientCredentials(dto);
    }
    throw new BadRequestException(OAUTH_ERRORS.UNSUPPORTED_GRANT_TYPE);
  }

  private async handleAuthorizationCode(dto: TokenDto) {
    if (!dto.code) {
      throw new BadRequestException(OAUTH_ERRORS.CODE_REQUIRED);
    }
    if (!this.redis.isAvailable()) {
      throw new UnauthorizedException(OAUTH_ERRORS.TOKEN_EXCHANGE_UNAVAILABLE);
    }

    const key = `${RedisKeyPrefix.OAUTH_CODE}${dto.code}`;
    const cached = await this.redis.getClient().get(key);
    if (!cached) {
      throw new UnauthorizedException(OAUTH_ERRORS.CODE_EXPIRED_OR_INVALID);
    }

    await this.redis.getClient().del(key);
    const data = JSON.parse(cached) as {
      userId: string;
      appId: string;
      redirectUri: string;
      codeChallenge?: string;
      codeChallengeMethod?: string;
    };

    if (dto.client_id && dto.client_id !== data.appId) {
      throw new UnauthorizedException(OAUTH_ERRORS.CLIENT_ID_MISMATCH);
    }

    if (dto.redirect_uri && dto.redirect_uri !== data.redirectUri) {
      throw new BadRequestException(OAUTH_ERRORS.REDIRECT_URI_MISMATCH);
    }

    if (data.codeChallenge) {
      if (!dto.code_verifier) {
        throw new BadRequestException(OAUTH_ERRORS.CODE_VERIFIER_REQUIRED);
      }
      const hashed = crypto.createHash("sha256").update(dto.code_verifier).digest("base64url");
      const isValidPkce =
        data.codeChallengeMethod === PkceChallengeMethod.PLAIN
          ? dto.code_verifier === data.codeChallenge
          : hashed === data.codeChallenge;
      if (!isValidPkce) {
        throw new UnauthorizedException(OAUTH_ERRORS.INVALID_CODE_VERIFIER);
      }
    }

    const user = await this.prisma.user.findUnique({
      where: { id: data.userId },
      include: { tenant: true },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("User associated with code is inactive or missing");
    }

    const accessToken = await this.keypairService.signJwt(
      {
        sub: user.id,
        email: user.email,
        email_verified: true,
        name: user.name,
        role: user.role,
        tenant_id: user.tenantId,
        tenant_slug: user.tenant?.slug,
        tenant_name: user.tenant?.name,
        appId: data.appId,
        apps: user.allowedApps,
      },
      {
        expiresIn: AUTH_CONFIG.OAUTH_ACCESS_TOKEN_EXPIRES_IN,
        subject: user.id,
        audience: data.appId,
      },
    );

    return {
      access_token: accessToken,
      token_type: AuthScheme.BEARER,
      expires_in: AUTH_CONFIG.OAUTH_ACCESS_TOKEN_TTL_SECONDS,
      scope: OIDC_SCOPES.DEFAULT_STRING,
    };
  }

  private async handleClientCredentials(dto: TokenDto) {
    if (!dto.client_id || !dto.client_secret) {
      throw new BadRequestException(OAUTH_ERRORS.CLIENT_CREDENTIALS_REQUIRED);
    }

    const app = await this.prisma.registeredApp.findFirst({
      where: isValidUuid(dto.client_id)
        ? { OR: [{ appId: dto.client_id }, { id: dto.client_id }] }
        : { appId: dto.client_id },
    });

    if (!app || !app.isActive) {
      throw new UnauthorizedException(OAUTH_ERRORS.INVALID_CLIENT_CREDENTIALS);
    }

    const isValid = await bcrypt.compare(dto.client_secret, app.clientSecretHash);
    if (!isValid) {
      throw new UnauthorizedException(OAUTH_ERRORS.INVALID_CLIENT_CREDENTIALS);
    }

    const token = await this.keypairService.signJwt(
      {
        sub: app.id,
        appId: app.appId,
        type: JwtTokenType.CLIENT_CREDENTIALS,
      },
      {
        expiresIn: AUTH_CONFIG.OAUTH_ACCESS_TOKEN_EXPIRES_IN,
        subject: app.id,
        audience: app.appId,
      },
    );

    return {
      access_token: token,
      token_type: AuthScheme.BEARER,
      expires_in: AUTH_CONFIG.OAUTH_ACCESS_TOKEN_TTL_SECONDS,
    };
  }
}
