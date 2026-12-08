/**
 * @file apps/api/src/modules/auth/auth.service.ts
 * @description OIDC token issuer, user authentication, and registration handler.
 * @module @devlab/portal-api/auth
 */

import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { KeypairService } from "./keys/keypair.service";
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto } from "./dto/auth.dto";
import {
  AppAccessScope,
  AuthScheme,
  JwtTokenType,
  NodeEnv,
  RedisKeyPrefix,
  UserRole,
} from "../../common/constants/enums";
import { AUTH_ERRORS } from "../../common/constants/messages";
import { AUTH_CONFIG, CRYPTO_CONFIG, REDIS_TTL_SECONDS } from "../../common/constants/timings";
import { buildResetPasswordUrl } from "../../common/constants/routes";
import { Logger } from "@yuva-devlab/logger";

@Injectable()
export class AuthService {
  private readonly logger = new Logger("AuthService");

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly keypairService: KeypairService,
  ) {}

  /**
   * Validates user credentials and returns active user record with tenant context.
   */
  async validateUser(dto: LoginDto) {
    const masked = dto.email.length > 3 ? `${dto.email.slice(0, 3)}***` : dto.email;
    this.logger.info(`[validateUser] Validating credentials for ${masked}`);
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: { tenant: true },
    });

    if (!user || !user.isActive) {
      this.logger.warn(`[validateUser] Account not found or deactivated for ${masked}`);
      throw new UnauthorizedException("Invalid credentials or account deactivated");
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      this.logger.warn(`[validateUser] Invalid password attempt for user ${user.id}`);
      throw new UnauthorizedException("Invalid credentials");
    }

    return user;
  }

  /**
   * Issues RS256 access token for authenticated portal user with tenant claims.
   */
  async login(dto: LoginDto) {
    const start = Date.now();
    const user = await this.validateUser(dto);

    if (dto.appId?.trim()) {
      const requestedApp = dto.appId.trim();
      const isPrivileged = user.role === UserRole.SUPER_ADMIN || user.role === UserRole.ADMIN;
      const app = await this.prisma.registeredApp.findFirst({
        where: { OR: [{ appId: requestedApp }, { slug: requestedApp }] },
      });
      const canonicalAppId = app?.appId ?? requestedApp;
      const hasAppAccess =
        isPrivileged ||
        user.allowedApps.includes(AppAccessScope.ALL) ||
        user.allowedApps.includes(canonicalAppId) ||
        user.allowedApps.includes(requestedApp) ||
        (app?.slug ? user.allowedApps.includes(app.slug) : false);
      if (!hasAppAccess) {
        this.logger.warn(
          `[login] Access denied for user ${user.id} (${user.email}) to app "${requestedApp}"`,
        );
        throw new ForbiddenException(
          `Access denied: You do not have permission to access ${app?.name ?? requestedApp}. Contact your administrator.`,
        );
      }
    }

    const token = await this.keypairService.signJwt(
      {
        sub: user.id,
        email: user.email,
        email_verified: true,
        name: user.name,
        role: user.role,
        tenant_id: user.tenantId,
        tenant_slug: user.tenant?.slug,
        tenant_name: user.tenant?.name,
        apps: user.allowedApps,
        type: JwtTokenType.USER_SESSION,
      },
      { expiresIn: AUTH_CONFIG.USER_SESSION_EXPIRES_IN, subject: user.id },
    );

    const duration = Date.now() - start;
    this.logger.info(`[login] User "${user.id}" logged in successfully (${duration}ms)`);

    return {
      accessToken: token,
      tokenType: AuthScheme.BEARER,
      expiresIn: AUTH_CONFIG.USER_SESSION_TTL_SECONDS,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        allowedApps: user.allowedApps,
        tenantId: user.tenantId,
        tenantSlug: user.tenant?.slug,
        tenantName: user.tenant?.name,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  /**
   * Registers a new user into the active workspace tenant.
   */
  async register(dto: RegisterDto) {
    const start = Date.now();
    const email = dto.email.toLowerCase().trim();
    this.logger.info(`[register] Initiating registration for ${email}`);
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      this.logger.warn(`[register] Email already registered: ${email}`);
      throw new BadRequestException("An account with this email already exists");
    }

    const defaultTenant = await this.prisma.tenant.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
    const tenantId = defaultTenant?.id;

    const passwordHash = await bcrypt.hash(dto.password, CRYPTO_CONFIG.BCRYPT_SALT_ROUNDS);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        role: UserRole.READ_ONLY,
        allowedApps: [],
        isActive: true,
        tenantId,
      },
      include: { tenant: true },
    });

    const token = await this.keypairService.signJwt(
      {
        sub: user.id,
        email: user.email,
        email_verified: false,
        name: user.name,
        role: user.role,
        tenant_id: user.tenantId,
        tenant_slug: user.tenant?.slug,
        tenant_name: user.tenant?.name,
        apps: user.allowedApps,
        type: JwtTokenType.USER_SESSION,
      },
      { expiresIn: AUTH_CONFIG.USER_SESSION_EXPIRES_IN, subject: user.id },
    );

    const duration = Date.now() - start;
    this.logger.info(`[register] User "${user.id}" registered successfully (${duration}ms)`);

    return {
      accessToken: token,
      tokenType: AuthScheme.BEARER,
      expiresIn: AUTH_CONFIG.USER_SESSION_TTL_SECONDS,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        tenantId: user.tenantId,
        tenantSlug: user.tenant?.slug,
        tenantName: user.tenant?.name,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  /**
   * Generates a 15-minute password reset recovery token stored in Redis.
   */
  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.toLowerCase().trim();
    this.logger.info(`[forgotPassword] Password reset requested for ${email}`);
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive || !this.redis.isAvailable()) {
      return { success: true, message: "If an account exists, a reset link will be sent." };
    }

    const token = crypto.randomBytes(CRYPTO_CONFIG.AUTH_RESET_TOKEN_BYTES).toString("hex");
    await this.redis
      .getClient()
      .set(
        `${RedisKeyPrefix.AUTH_RESET}${token}`,
        user.id,
        "EX",
        REDIS_TTL_SECONDS.AUTH_RESET_TOKEN,
      );
    this.logger.info(`[forgotPassword] Reset token issued for user ${user.id}`);

    const isDev = process.env.NODE_ENV === NodeEnv.DEVELOPMENT && !process.env.K_SERVICE;
    const resetUrl = buildResetPasswordUrl({ token });

    return {
      success: true,
      message: "If an account exists, a reset link will be sent.",
      resetToken: isDev ? token : undefined,
      resetUrl: isDev ? resetUrl : undefined,
    };
  }

  /**
   * Resets password using valid one-time token from Redis.
   */
  async resetPassword(dto: ResetPasswordDto) {
    if (!this.redis.isAvailable()) {
      throw new BadRequestException(AUTH_ERRORS.PASSWORD_RESET_UNAVAILABLE);
    }
    const key = `${RedisKeyPrefix.AUTH_RESET}${dto.token}`;
    const userId = await this.redis.getClient().get(key);
    if (!userId) {
      this.logger.warn("[resetPassword] Invalid or expired reset token");
      throw new BadRequestException(AUTH_ERRORS.INVALID_OR_EXPIRED_RESET_TOKEN);
    }

    await this.redis.getClient().del(key);
    const passwordHash = await bcrypt.hash(dto.newPassword, CRYPTO_CONFIG.BCRYPT_SALT_ROUNDS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    this.logger.info(`[resetPassword] Password updated successfully for user ${userId}`);

    return { success: true, message: "Password updated successfully" };
  }

  /**
   * Retrieves active user by primary ID with tenant context.
   */
  async getUserById(id: string) {
    this.logger.info(`[getUserById] Querying user profile for ${id}`);
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        tenantId: true,
        tenant: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        avatarUrl: true,
        isActive: true,
        createdAt: true,
      },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("Account is inactive or not found");
    }
    return user;
  }
}
