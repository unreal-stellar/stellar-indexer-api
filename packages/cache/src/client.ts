import Redis from "ioredis";

let redisClient: Redis | null = null;

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
  maxRetriesPerRequest?: number;
  enableReadyCheck?: boolean;
  tls?: boolean;
}

export function createRedisClient(config: RedisConfig): Redis {
  const client = new Redis({
    host: config.host,
    port: config.port,
    password: config.password,
    db: config.db ?? 0,
    keyPrefix: config.keyPrefix ?? "stellar:",
    maxRetriesPerRequest: config.maxRetriesPerRequest ?? 3,
    enableReadyCheck: config.enableReadyCheck ?? true,
    tls: config.tls ? {} : undefined,
    lazyConnect: true,
  });

  client.on("error", (err) => {
    console.error("[Redis] Connection error:", err.message);
  });

  client.on("connect", () => {
    console.log("[Redis] Connected");
  });

  client.on("reconnecting", () => {
    console.warn("[Redis] Reconnecting...");
  });

  return client;
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error(
      "Redis client not initialized. Call initializeCache() first.",
    );
  }
  return redisClient;
}

export function initializeCache(config: RedisConfig): Redis {
  redisClient = createRedisClient(config);
  return redisClient;
}

export async function disconnectCache(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}
