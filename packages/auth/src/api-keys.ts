import crypto from "crypto";
import bcrypt from "bcryptjs";

const API_KEY_PREFIX = "sk_";
const API_KEY_BYTES = 32;

export interface ApiKeyData {
  key: string;
  hash: string;
  prefix: string;
}

/**
 * Generate a new API key and its bcrypt hash for storage.
 * The raw key is only returned once — store only the hash.
 */
export async function generateApiKey(
  env: "live" | "test" = "live",
): Promise<ApiKeyData> {
  const prefix = `${API_KEY_PREFIX}${env}_`;
  const raw = crypto.randomBytes(API_KEY_BYTES).toString("base64url");
  const key = `${prefix}${raw}`;
  const hash = await bcrypt.hash(key, 12);
  return { key, hash, prefix };
}

/**
 * Verify a raw API key against a stored bcrypt hash.
 */
export async function verifyApiKey(
  raw: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(raw, hash);
}

/**
 * Extract the prefix from an API key for fast database lookup.
 */
export function extractApiKeyPrefix(key: string): string {
  return key.substring(0, key.indexOf("_", key.indexOf("_") + 1) + 9);
}

/**
 * Hash a password with bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a bcrypt hash.
 */
export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a cryptographically secure random token (hex).
 */
export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}
