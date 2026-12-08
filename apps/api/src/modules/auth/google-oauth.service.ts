/**
 * @file apps/api/src/modules/auth/google-oauth.service.ts
 * @description Server-side Google OAuth 2.0 / OIDC login with PKCE S256, CSRF state cookie,
 * JWKS `id_token` verification, and strict `email_verified === true` account linking.
 * @module @devlab/portal-api/auth
 */

import * as crypto from "node:crypto";
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from "@nestjs/common";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { Logger } from "@yuva-devlab/logger";
import { PrismaService } from "../../prisma/prisma.service";
import { RedisService } from "../redis/redis.service";
import { KeypairService } from "./keys/keypair.service";
import { AUTH_CONFIG } from "../../common/constants/timings";
import { AuthScheme, RedisKeyPrefix, UserRole } from "../../common/constants/enums";

const GOOGLE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_STATE_TTL_SECONDS = 600;

interface GoogleOAuthStatePayload {
  codeVerifier: string;
  nonce: string;
  redirectUri?: string;
  appId?: string;
}

@Injectable()
export class GoogleOAuthService {
  private readonly logger = new Logger("GoogleOAuthService");

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly keypairService: KeypairService,
  ) {}

  private getGoogleConfig() {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const callbackUrl =
      process.env.GOOGLE_CALLBACK_URL ?? "http://localhost:4000/auth/google/callback";
    if (!clientId || !clientSecret) {
      throw new InternalServerErrorException("Google OAuth is not configured on this server");
    }
    return { clientId, clientSecret, callbackUrl };
  }

  async createAuthorizationUrl(params: { redirectUri?: string; appId?: string }) {
    const { clientId, callbackUrl } = this.getGoogleConfig();
    const state = crypto.randomBytes(24).toString("base64url");
    const nonce = crypto.randomBytes(24).toString("base64url");
    const codeVerifier = crypto.randomBytes(32).toString("base64url");
    const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");

    const payload: GoogleOAuthStatePayload = {
      codeVerifier,
      nonce,
      redirectUri: params.redirectUri,
      appId: params.appId,
    };

    if (!this.redis.isAvailable()) {
      throw new InternalServerErrorException("Redis is required for OAuth state verification");
    }
    await this.redis
      .getClient()
      .set(
        `${RedisKeyPrefix.OAUTH_CODE}google:${state}`,
        JSON.stringify(payload),
        "EX",
        GOOGLE_STATE_TTL_SECONDS,
      );

    const url = new URL(GOOGLE_AUTH_URL);
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", callbackUrl);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("state", state);
    url.searchParams.set("nonce", nonce);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");

    return { url: url.toString(), state };
  }

  async handleCallback(params: { code?: string; state?: string; cookieState?: string }) {
    if (
      !params.code ||
      !params.state ||
      !params.cookieState ||
      params.state !== params.cookieState
    ) {
      throw new UnauthorizedException("Invalid or missing Google OAuth CSRF state");
    }
    if (!this.redis.isAvailable()) {
      throw new InternalServerErrorException("Redis is required for OAuth state verification");
    }

    const stateKey = `${RedisKeyPrefix.OAUTH_CODE}google:${params.state}`;
    const rawState = await this.redis.getClient().get(stateKey);
    await this.redis.getClient().del(stateKey);
    if (!rawState) {
      throw new UnauthorizedException("Expired or replayed Google OAuth state");
    }
    const stored = JSON.parse(rawState) as GoogleOAuthStatePayload;
    const { clientId, clientSecret, callbackUrl } = this.getGoogleConfig();

    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: params.code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
        code_verifier: stored.codeVerifier,
      }),
      signal: AbortSignal.timeout(5_000),
    });

    if (!tokenRes.ok) {
      throw new UnauthorizedException("Failed to exchange Google authorization code");
    }
    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      throw new UnauthorizedException("Google response missing id_token");
    }

    const { payload } = await jwtVerify(tokenJson.id_token, GOOGLE_JWKS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
    });

    if (payload.nonce !== stored.nonce) {
      throw new UnauthorizedException("Google id_token nonce mismatch");
    }
    if (payload.email_verified !== true || typeof payload.email !== "string") {
      throw new UnauthorizedException("Google account email must be verified");
    }

    const email = payload.email.toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { tenant: true },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("No active Yuva DevLab account is linked to this email");
    }

    const sessionToken = await this.keypairService.signJwt(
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
        type: "user_session",
      },
      {
        expiresIn: AUTH_CONFIG.USER_SESSION_EXPIRES_IN,
        subject: user.id,
      },
    );

    if (
      user.role !== UserRole.SUPER_ADMIN &&
      stored.appId &&
      !user.allowedApps.includes(stored.appId)
    ) {
      throw new BadRequestException("User does not have access to the requested application");
    }

    this.logger.info(`[handleCallback] Google OIDC login verified for user ${user.id}`);
    return {
      access_token: sessionToken,
      token_type: AuthScheme.BEARER,
      redirectUri: stored.redirectUri,
    };
  }
}
