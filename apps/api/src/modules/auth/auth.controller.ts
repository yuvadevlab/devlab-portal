/**
 * @file apps/api/src/modules/auth/auth.controller.ts
 * @description Controller providing OAuth2/OIDC endpoints and user session authentication.
 * @module @devlab/portal-api/auth
 */

import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import type { Response } from "express";
import { AuthService } from "./auth.service";
import { OAuthService } from "./oauth.service";
import { AuthGuard } from "./auth.guard";
import {
  LoginDto,
  RegisterDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  AuthorizeDto,
  TokenDto,
} from "./dto/auth.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { API_CONTROLLER_ROUTES } from "../../common/constants/routes";
import { THROTTLE_CONFIG } from "../../common/constants/timings";
import { Logger } from "@yuva-devlab/logger";

@Controller()
export class AuthController {
  private readonly logger = new Logger("AuthController");

  constructor(
    private readonly authService: AuthService,
    private readonly oauthService: OAuthService,
  ) {}

  /**
   * Direct login for Web Shell operator credentials. Rate-limited to 5 req/min.
   */
  @Post(API_CONTROLLER_ROUTES.AUTH.LOGIN)
  @UseGuards(ThrottlerGuard)
  @Throttle({
    auth: { limit: THROTTLE_CONFIG.AUTH_LIMIT_COUNT, ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS },
  })
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    this.logger.info("[login] Incoming login request");
    return this.authService.login(dto);
  }

  /**
   * Keeps the registration contract available for future use but disables self-registration.
   */
  @Post(API_CONTROLLER_ROUTES.AUTH.REGISTER)
  @UseGuards(AuthGuard, ThrottlerGuard)
  @Throttle({
    auth: { limit: THROTTLE_CONFIG.AUTH_LIMIT_COUNT, ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS },
  })
  async register(@Body() _dto: RegisterDto): Promise<never> {
    this.logger.warn("[register] Self-registration endpoint is disabled");
    throw new NotFoundException();
  }

  /**
   * Initiates password reset recovery flow. Rate-limited to 5 req/min.
   */
  @Post(API_CONTROLLER_ROUTES.AUTH.FORGOT_PASSWORD)
  @UseGuards(ThrottlerGuard)
  @Throttle({
    auth: { limit: THROTTLE_CONFIG.AUTH_LIMIT_COUNT, ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS },
  })
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    this.logger.info("[forgotPassword] Password recovery requested");
    return this.authService.forgotPassword(dto);
  }

  /**
   * Resets password using verification token. Rate-limited to 5 req/min.
   */
  @Post(API_CONTROLLER_ROUTES.AUTH.RESET_PASSWORD)
  @UseGuards(ThrottlerGuard)
  @Throttle({
    auth: { limit: THROTTLE_CONFIG.AUTH_LIMIT_COUNT, ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS },
  })
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto) {
    this.logger.info("[resetPassword] Reset password confirmation submitted");
    return this.authService.resetPassword(dto);
  }

  /**
   * Returns current authenticated user profile.
   */
  @Get(API_CONTROLLER_ROUTES.AUTH.ME)
  @UseGuards(AuthGuard)
  async getMe(@CurrentUser() user: { sub: string }) {
    this.logger.info(`[getMe] Fetching current profile for actor=${user?.sub}`);
    return this.authService.getUserById(user.sub);
  }

  /**
   * OIDC Authorization endpoint initiating PKCE flow for the authenticated session user.
   */
  @Get(API_CONTROLLER_ROUTES.AUTH.OAUTH_AUTHORIZE)
  @UseGuards(AuthGuard, ThrottlerGuard)
  @Throttle({
    default: {
      limit: THROTTLE_CONFIG.AUTH_SESSION_LIMIT_COUNT,
      ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS,
    },
  })
  async authorize(
    @Query() dto: AuthorizeDto,
    @CurrentUser() user: { sub: string },
    @Res() res: Response,
  ) {
    this.logger.info(`[authorize] OIDC authorization initiated for client_id=${dto.client_id}`);
    const result = await this.oauthService.authorize(dto, user.sub);
    return res.redirect(result.redirectUrl);
  }

  /**
   * Standard RFC 6749 OAuth2 Token Exchange endpoint.
   */
  @Post(API_CONTROLLER_ROUTES.AUTH.OAUTH_TOKEN)
  @UseGuards(ThrottlerGuard)
  @Throttle({
    default: {
      limit: THROTTLE_CONFIG.AUTH_SESSION_LIMIT_COUNT,
      ttl: THROTTLE_CONFIG.DEFAULT_TTL_MS,
    },
  })
  @HttpCode(HttpStatus.OK)
  async token(@Body() dto: TokenDto) {
    this.logger.info(`[token] Token exchange request (grant_type=${dto.grant_type})`);
    return this.oauthService.exchangeToken(dto);
  }
}
