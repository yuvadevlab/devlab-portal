/**
 * @file apps/api/src/modules/auth/auth.module.ts
 * @description NestJS module configuring OAuth2 authentication, JWT issuance, and JWKS endpoints.
 * @module @devlab/portal-api/auth
 */

import { Global, Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { OAuthService } from "./oauth.service";
import { AuthController } from "./auth.controller";
import { GoogleOAuthController } from "./google-oauth.controller";
import { GoogleOAuthService } from "./google-oauth.service";
import { JwksController } from "./jwks.controller";
import { KeypairService } from "./keys/keypair.service";
import { AuthGuard } from "./auth.guard";

@Global()
@Module({
  controllers: [AuthController, GoogleOAuthController, JwksController],
  providers: [AuthService, OAuthService, GoogleOAuthService, KeypairService, AuthGuard],
  exports: [AuthService, OAuthService, GoogleOAuthService, KeypairService, AuthGuard],
})
export class AuthModule {}
