import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { initializeDatabase, disconnectDatabase } from "@stellar-indexer/db";
import { initializeCache, disconnectCache } from "@stellar-indexer/cache";
import { initializeLogger } from "@stellar-indexer/monitoring";

const logger = initializeLogger({
  level: env.LOG_LEVEL,
  env: env.NODE_ENV,
  service: "api",
  pretty: env.NODE_ENV === "development",
});

async function start() {
  logger.info("Starting Stellar Indexer API...");

  // Initialize database
  const db = initializeDatabase({
    host: env.DB_HOST,
    port: env.DB_PORT,
    database: env.DB_NAME,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    ssl: env.DB_SSL,
    maxConnections: env.DB_MAX_CONNECTIONS,
  });
  logger.info("Database initialized");

  // Initialize Redis cache
  initializeCache({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    db: env.REDIS_DB,
  });
  logger.info("Redis cache initialized");

  // Build Fastify app
  const app = await createApp(env, logger);

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutdown signal received");
    try {
      await app.close();
      await disconnectDatabase();
      await disconnectCache();
      logger.info("Graceful shutdown complete");
      process.exit(0);
    } catch (err) {
      logger.error({ err }, "Error during shutdown");
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Start listening
  try {
    const address = await app.listen({ port: env.PORT, host: env.HOST });
    logger.info({ address }, "Server started");
    logger.info(`API docs available at ${address}/docs`);
    logger.info(`GraphiQL available at ${address}/graphql`);
  } catch (err) {
    logger.error({ err }, "Failed to start server");
    process.exit(1);
  }
}

start();
