export * from "./client.js";
export * from "./keys.js";

import { getRedisClient } from "./client.js";

export async function get<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  const value = await client.get(key);
  if (value === null) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return value as unknown as T;
  }
}

export async function set<T>(
  key: string,
  value: T,
  ttlSeconds?: number,
): Promise<void> {
  const client = getRedisClient();
  const serialized = JSON.stringify(value);
  if (ttlSeconds !== undefined) {
    await client.setex(key, ttlSeconds, serialized);
  } else {
    await client.set(key, serialized);
  }
}

export async function del(...keys: string[]): Promise<void> {
  const client = getRedisClient();
  await client.del(...keys);
}

export async function exists(key: string): Promise<boolean> {
  const client = getRedisClient();
  return (await client.exists(key)) === 1;
}

export async function increment(key: string, by = 1): Promise<number> {
  const client = getRedisClient();
  return client.incrby(key, by);
}

export async function expire(key: string, ttlSeconds: number): Promise<void> {
  const client = getRedisClient();
  await client.expire(key, ttlSeconds);
}

export async function getOrSet<T>(
  key: string,
  factory: () => Promise<T>,
  ttlSeconds?: number,
): Promise<T> {
  const cached = await get<T>(key);
  if (cached !== null) return cached;
  const value = await factory();
  await set(key, value, ttlSeconds);
  return value;
}

export async function publish(
  channel: string,
  message: unknown,
): Promise<void> {
  const client = getRedisClient();
  await client.publish(channel, JSON.stringify(message));
}

export async function hset(
  key: string,
  field: string,
  value: unknown,
): Promise<void> {
  const client = getRedisClient();
  await client.hset(key, field, JSON.stringify(value));
}

export async function hget<T>(key: string, field: string): Promise<T | null> {
  const client = getRedisClient();
  const value = await client.hget(key, field);
  if (value === null) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return value as unknown as T;
  }
}

export async function hgetall<T>(key: string): Promise<Record<string, T>> {
  const client = getRedisClient();
  const map = await client.hgetall(key);
  return Object.fromEntries(
    Object.entries(map).map(([k, v]) => {
      try {
        return [k, JSON.parse(v) as T];
      } catch {
        return [k, v as unknown as T];
      }
    }),
  );
}
