/**
 * @file apps/api/src/modules/auth/jwks.controller.ts
 * @description Controller serving RFC 7517 JWKS endpoint and OIDC discovery metadata.
 * @module @devlab/portal-api/auth
 */

import { Controller, Get, Header } from "@nestjs/common";
import { KeypairService } from "./keys/keypair.service";
import { OIDC_ROUTES } from "@/common/constants/routes";
import { DEFAULT_ORIGIN, OIDC_DISCOVERY_DEFAULTS, OIDC_SCOPES } from "@/common/constants/defaults";
import { ContentType, HttpHeader, JwtAlgorithm, OAuthResponseType } from "@/common/constants/enums";

@Controller(OIDC_ROUTES.WELL_KNOWN_PREFIX)
export class JwksController {
  constructor(private readonly keypairService: KeypairService) {}

  /**
   * Returns standard JWK Set containing public keys for RS256 token verification.
   * Cached for 1 hour by downstream microservices.
   */
  @Get(OIDC_ROUTES.JWKS_ENDPOINT)
  @Header(HttpHeader.CONTENT_TYPE, ContentType.APPLICATION_JSON)
  @Header(HttpHeader.CACHE_CONTROL, "public, max-age=3600")
  getJwks(): { keys: unknown[]; pem?: string } {
    return {
      ...this.keypairService.getPublicJwks(),
      pem: this.keypairService.getPublicPem(),
    };
  }

  /**
   * Returns active RS256 public key formatted as SPKI PEM text.
   */
  @Get(OIDC_ROUTES.PUBLIC_PEM_ENDPOINT)
  @Header(HttpHeader.CONTENT_TYPE, ContentType.TEXT_PLAIN)
  getPublicPem(): string {
    return this.keypairService.getPublicPem();
  }

  /**
   * Returns RFC 8414 OpenID Connect Discovery metadata.
   */
  @Get(OIDC_ROUTES.OPENID_CONFIG_ENDPOINT)
  @Header(HttpHeader.CONTENT_TYPE, ContentType.APPLICATION_JSON)
  getOpenIdConfiguration() {
    const issuer = process.env.OIDC_ISSUER || DEFAULT_ORIGIN.API;
    return {
      issuer,
      authorization_endpoint: `${issuer}${OIDC_ROUTES.AUTHORIZE_PATH}`,
      token_endpoint: `${issuer}${OIDC_ROUTES.TOKEN_PATH}`,
      jwks_uri: `${issuer}${OIDC_ROUTES.JWKS}`,
      response_types_supported: [OAuthResponseType.CODE, OAuthResponseType.TOKEN],
      subject_types_supported: OIDC_DISCOVERY_DEFAULTS.SUBJECT_TYPES_SUPPORTED,
      id_token_signing_alg_values_supported: [JwtAlgorithm.RS256],
      scopes_supported: OIDC_SCOPES.SUPPORTED,
      token_endpoint_auth_methods_supported:
        OIDC_DISCOVERY_DEFAULTS.TOKEN_ENDPOINT_AUTH_METHODS_SUPPORTED,
      claims_supported: OIDC_DISCOVERY_DEFAULTS.CLAIMS_SUPPORTED,
    };
  }
}
