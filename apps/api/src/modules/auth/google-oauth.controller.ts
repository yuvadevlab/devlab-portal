/**
 * @file apps/api/src/modules/auth/google-oauth.controller.ts
 * @description HTTP endpoints for Google OAuth 2.0 / OIDC login and account linking.
 * @module @devlab/portal-api/auth
 */

import { Controller, Get, Query, Req, Res, UseGuards } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { GoogleOAuthService } from "./google-oauth.service";

const GOOGLE_STATE_COOKIE = "devlab_google_oauth_state";

@Controller("auth/google")
@UseGuards(ThrottlerGuard)
export class GoogleOAuthController {
  constructor(private readonly googleOAuth: GoogleOAuthService) {}

  @Get("start")
  async start(
    @Query("redirect_uri") redirectUri: string | undefined,
    @Query("app_id") appId: string | undefined,
    @Res() res: Response,
  ) {
    const { url, state } = await this.googleOAuth.createAuthorizationUrl({ redirectUri, appId });
    res.cookie(GOOGLE_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600_000,
      path: "/auth/google",
    });
    return res.redirect(url);
  }

  @Get("callback")
  async callback(
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const cookieHeader = req.headers.cookie ?? "";
    const cookieState = cookieHeader
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${GOOGLE_STATE_COOKIE}=`))
      ?.slice(`${GOOGLE_STATE_COOKIE}=`.length);

    const result = await this.googleOAuth.handleCallback({
      code,
      state,
      cookieState: cookieState ? decodeURIComponent(cookieState) : undefined,
    });

    res.clearCookie(GOOGLE_STATE_COOKIE, { path: "/auth/google" });
    res.cookie("devlab_access_token", result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 8 * 60 * 60 * 1000,
      path: "/",
    });

    const webOrigin = process.env.PORTAL_WEB_URL || "http://localhost:3000";
    return res.redirect(`${webOrigin}/apps`);
  }
}
