# ADR 0001: Centralized SSO Control Plane & Asymmetric RS256 Tokens

## Status

Accepted (Implemented & Deployed)

## Context

The deployed DevLab ecosystem consists of distinct web and API applications (**FinAI** `fin-ai`, **QuantAI** `quant-ai`, and **DevLab AI Studio** `ai-studio`) running across Vercel and Google Cloud Run. Managing discrete credentials or sharing a symmetric `HS256` secret across downstream services creates credential sprawl and means any compromised consumer could forge tokens.

## Decision

DevLab Portal serves as the single Identity Provider (IdP) and OIDC/JWKS authority:

1. Users authenticate centrally at DevLab Portal (`https://portal-staging-yuvadevlab.vercel.app` in staging, `https://portal-yuvadevlab.vercel.app` in prod, `:3001` locally).
2. `KeypairService` signs RS256 JWTs using a persistent 2048-bit RSA private key (`JWT_PRIVATE_KEY` mounted from GCP Secret Manager) and derives `kid` from `jose.calculateJwkThumbprint(jwk, "sha256")`.
3. Consumer APIs verify incoming tokens statelessly via `GET /.well-known/jwks.json` using `@yuva-devlab/auth-server` / `devlab-auth`, which automatically refresh JWKS on `kid` rotation (`JWT_PREVIOUS_PUBLIC_KEY` supports zero-downtime rotation).
4. Redirection parameters (`?app=<id>&redirect=<url>`) and `apps` JWT claims enforce per-user application access across `fin-ai`, `quant-ai`, and `ai-studio`.

## Consequences

- **Least Privilege:** Only `devlab-portal-api` holds `JWT_PRIVATE_KEY`; downstream services only read public keys.
- **Zero-Downtime Key Rotation:** Thumbprint-based `kid` + `JWT_PREVIOUS_PUBLIC_KEY` allow rotating keys without breaking active sessions or requiring downstream redeployments.
