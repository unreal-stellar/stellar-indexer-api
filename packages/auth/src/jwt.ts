import jwt from "jsonwebtoken";
import type { AuthPayload } from "@stellar-indexer/shared";

export interface JwtConfig {
  secret: string;
  expiresIn?: string;
  issuer?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

let jwtConfig: JwtConfig;

export function initializeJwt(config: JwtConfig): void {
  jwtConfig = config;
}

export function signAccessToken(
  payload: Omit<AuthPayload, "iat" | "exp">,
): string {
  if (!jwtConfig)
    throw new Error("JWT not initialized. Call initializeJwt() first.");
  return jwt.sign(payload, jwtConfig.secret, {
    expiresIn: (jwtConfig.expiresIn ?? "24h") as jwt.SignOptions["expiresIn"],
    issuer: jwtConfig.issuer ?? "stellar-indexer-api",
  });
}

export function signRefreshToken(sub: string): string {
  if (!jwtConfig) throw new Error("JWT not initialized.");
  return jwt.sign({ sub, type: "refresh" }, jwtConfig.secret, {
    expiresIn: "30d",
    issuer: jwtConfig.issuer ?? "stellar-indexer-api",
  });
}

export function verifyToken(token: string): AuthPayload {
  if (!jwtConfig) throw new Error("JWT not initialized.");
  const decoded = jwt.verify(token, jwtConfig.secret, {
    issuer: jwtConfig.issuer ?? "stellar-indexer-api",
  });
  return decoded as AuthPayload;
}

export function decodeToken(token: string): AuthPayload | null {
  try {
    return jwt.decode(token) as AuthPayload;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  return Date.now() >= decoded.exp * 1000;
}
