import { z } from "zod";
import { WebSocketBroadcastServer } from "./server.js";
import { initializeLogger } from "@stellar-indexer/monitoring";

const WsEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "staging", "production", "test"])
    .default("development"),
  WS_PORT: z.coerce.number().int().positive().default(3001),
  REDIS_HOST: z.string().default("localhost"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
});

const env = WsEnvSchema.parse(process.env);

const logger = initializeLogger({
  level: env.LOG_LEVEL,
  env: env.NODE_ENV,
  service: "websocket",
  pretty: env.NODE_ENV === "development",
});

async function main() {
  logger.info("Starting WebSocket broadcast server...");

  const server = new WebSocketBroadcastServer(env.WS_PORT, logger);

  await server.subscribeToRedis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutdown signal received");
    await server.close();
    process.exit(0);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  logger.info({ port: env.WS_PORT }, "WebSocket server ready");
}

main().catch((err) => {
  logger.error({ err }, "Fatal WebSocket server error");
  process.exit(1);
});
