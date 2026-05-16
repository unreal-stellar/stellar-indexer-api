import { PAGINATION_DEFAULTS } from "../constants/index.js";
import type { PaginationMeta } from "../types/api.js";

export function buildCursor(sequence: number, id: string): string {
  return Buffer.from(`${sequence}:${id}`).toString("base64url");
}

export function parseCursor(
  cursor: string,
): { sequence: number; id: string } | null {
  try {
    const decoded = Buffer.from(cursor, "base64url").toString("utf8");
    const colonIndex = decoded.indexOf(":");
    if (colonIndex === -1) return null;
    const sequence = parseInt(decoded.slice(0, colonIndex), 10);
    const id = decoded.slice(colonIndex + 1);
    if (isNaN(sequence)) return null;
    return { sequence, id };
  } catch {
    return null;
  }
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number = PAGINATION_DEFAULTS.LIMIT,
  nextCursor?: string,
): PaginationMeta {
  return {
    total,
    limit,
    page,
    hasMore: page * limit < total,
    totalPages: Math.ceil(total / limit),
    nextCursor,
  };
}

export function stroopsToXLM(stroops: string | number): string {
  const value = typeof stroops === "string" ? parseInt(stroops, 10) : stroops;
  return (value / 10_000_000).toFixed(7);
}

export function xlmToStroops(xlm: string | number): string {
  const value = typeof xlm === "string" ? parseFloat(xlm) : xlm;
  return Math.round(value * 10_000_000).toString();
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function chunk<T>(array: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    chunks.push(array.slice(i, i + size));
  }
  return chunks;
}

export async function retry<T>(
  fn: () => Promise<T>,
  options: { attempts?: number; delay?: number; backoff?: number } = {},
): Promise<T> {
  const { attempts = 3, delay = 1000, backoff = 2 } = options;
  try {
    return await fn();
  } catch (error) {
    if (attempts <= 1) throw error;
    await sleep(delay);
    return retry(fn, {
      attempts: attempts - 1,
      delay: delay * backoff,
      backoff,
    });
  }
}

export function formatAmount(amount: string, decimals = 7): string {
  const num = parseFloat(amount);
  if (isNaN(num)) return "0.0000000";
  return num.toFixed(decimals);
}

export function isValidStellarAddress(address: string): boolean {
  return /^G[A-Z0-9]{55}$/.test(address);
}

export function generateApiKey(): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const randomPart = Array.from(
    { length: 48 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join("");
  return `sk_${randomPart}`;
}
