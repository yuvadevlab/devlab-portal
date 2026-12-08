/**
 * @file apps/api/src/modules/auth/keys/keypair.service.ts
 * @description Manages RSA 2048-bit keypairs for RS256 JWT signing, verification, and JWKS publishing.
 * @module @devlab/portal-api/auth/keys
 */

import { Injectable, OnModuleInit } from "@nestjs/common";
import * as jose from "jose";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Logger } from "@yuva-devlab/logger";

@Injectable()
export class KeypairService implements OnModuleInit {
  private readonly logger = new Logger("KeypairService");
  private privateKey!: jose.CryptoKey | Uint8Array;
  private publicKey!: jose.CryptoKey | Uint8Array;
  private publicJwk!: jose.JWK;
  private previousPublicJwk: jose.JWK | null = null;
  private previousPublicKey: jose.CryptoKey | Uint8Array | null = null;
  private publicPem = "";
  private keyId = "";

  /**
   * Loads existing RSA keypair from `JWT_PRIVATE_KEY` env, `.keys/` disk storage, or generates a new 2048-bit keypair.
   */
  async onModuleInit(): Promise<void> {
    const envPrivatePem = process.env.JWT_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();

    if (envPrivatePem) {
      this.logger.info("Loading RSA keypair from JWT_PRIVATE_KEY environment secret...");
      this.privateKey = await jose.importPKCS8(envPrivatePem, "RS256");
      const pubPem = crypto
        .createPublicKey(envPrivatePem)
        .export({ type: "spki", format: "pem" })
        .toString();
      this.publicKey = await jose.importSPKI(pubPem, "RS256");
      this.publicPem = pubPem;
    } else {
      const keysDir = path.resolve(process.cwd(), ".keys");
      const privateKeyPath = path.join(keysDir, "private.key");

      if (fs.existsSync(privateKeyPath)) {
        this.logger.info("Loading existing RSA keypair from filesystem...");
        const pem = fs.readFileSync(privateKeyPath, "utf-8");
        this.privateKey = await jose.importPKCS8(pem, "RS256");
        const publicKeyPath = path.join(keysDir, "public.key");
        const pubPem = fs.readFileSync(publicKeyPath, "utf-8");
        this.publicKey = await jose.importSPKI(pubPem, "RS256");
        this.publicPem = pubPem;
      } else {
        this.logger.info("Generating new RSA 2048-bit keypair for RS256 tokens...");
        const pair = await jose.generateKeyPair("RS256", { modulusLength: 2048 });
        this.privateKey = pair.privateKey;
        this.publicKey = pair.publicKey;

        try {
          fs.mkdirSync(keysDir, { recursive: true });
          const pemPrivate = await jose.exportPKCS8(pair.privateKey);
          const pemPublic = await jose.exportSPKI(pair.publicKey);
          this.publicPem = pemPublic;
          fs.writeFileSync(privateKeyPath, pemPrivate, "utf-8");
          fs.writeFileSync(path.join(keysDir, "public.key"), pemPublic, "utf-8");
          this.logger.info("Persisted generated RSA keypair to .keys directory.");
        } catch (err) {
          this.logger.warn("Could not persist keypair to disk, using in-memory keys:", err);
          this.publicPem = await jose.exportSPKI(this.publicKey);
        }
      }
    }

    const jwk = await jose.exportJWK(this.publicKey);
    const thumbprint = await jose.calculateJwkThumbprint(jwk, "sha256");
    this.keyId = `devlab-${thumbprint.slice(0, 12)}`;
    this.publicJwk = {
      ...jwk,
      kid: this.keyId,
      use: "sig",
      alg: "RS256",
    };

    const prevPublicPem = process.env.JWT_PREVIOUS_PUBLIC_KEY?.replace(/\\n/g, "\n").trim();
    if (prevPublicPem) {
      const prevKey = await jose.importSPKI(prevPublicPem, "RS256");
      this.previousPublicKey = prevKey;
      const prevJwk = await jose.exportJWK(prevKey);
      const prevThumb = await jose.calculateJwkThumbprint(prevJwk, "sha256");
      this.previousPublicJwk = {
        ...prevJwk,
        kid: `devlab-${prevThumb.slice(0, 12)}`,
        use: "sig",
        alg: "RS256",
      };
    }

    this.logger.info(`RS256 JWKS initialized with key ID: ${this.keyId}`);
  }

  /**
   * Returns active public key formatted as SPKI PEM string.
   */
  getPublicPem(): string {
    return this.publicPem;
  }

  /**
   * Returns RFC 7517 compliant public JSON Web Key Set.
   */
  getPublicJwks(): { keys: jose.JWK[] } {
    return {
      keys: this.previousPublicJwk ? [this.publicJwk, this.previousPublicJwk] : [this.publicJwk],
    };
  }

  /**
   * Signs a payload into an RS256 JSON Web Token.
   */
  async signJwt(
    payload: Record<string, unknown>,
    options: { expiresIn?: string; subject?: string; audience?: string } = {},
  ): Promise<string> {
    const issuer = process.env.OIDC_ISSUER || "http://localhost:4000";
    let jwtBuilder = new jose.SignJWT(payload)
      .setProtectedHeader({ alg: "RS256", kid: this.keyId })
      .setIssuedAt()
      .setIssuer(issuer)
      .setExpirationTime(options.expiresIn || "1h");

    if (options.subject) {
      jwtBuilder = jwtBuilder.setSubject(options.subject);
    }
    if (options.audience) {
      jwtBuilder = jwtBuilder.setAudience(options.audience);
    }

    return jwtBuilder.sign(this.privateKey);
  }

  /**
   * Verifies an RS256 JSON Web Token against the active (or previous rotated) public key.
   */
  async verifyJwt(token: string): Promise<jose.JWTVerifyResult> {
    const issuer = process.env.OIDC_ISSUER || "http://localhost:4000";
    try {
      return await jose.jwtVerify(token, this.publicKey, { issuer });
    } catch (primaryErr) {
      if (this.previousPublicKey) {
        return jose.jwtVerify(token, this.previousPublicKey, { issuer });
      }
      throw primaryErr;
    }
  }
}
