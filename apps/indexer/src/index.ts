import { indexerEnv } from "./config.js";
import { HorizonClient } from "./horizon.js";
import { StellarIndexer } from "./indexer.js";
import { initializeDatabase, disconnectDatabase } from "@stellar-indexer/db";
import { initializeCache, disconnectCache } from "@stellar-indexer/cache";
import { initializeQueues } from "@stellar-indexer/queue";
import {
  initializeLogger,
  createLedgerWorker,
} from "@stellar-indexer/monitoring";

const logger = initializeLogger({
  level: indexerEnv.LOG_LEVEL,
  env: indexerEnv.NODE_ENV,
  service: "indexer",
  pretty: indexerEnv.NODE_ENV === "development",
});

async function main() {
  logger.info("Initializing Stellar Indexer...");

  // Initialize database
  initializeDatabase({
    host: indexerEnv.DB_HOST,
    port: indexerEnv.DB_PORT,
    database: indexerEnv.DB_NAME,
    username: indexerEnv.DB_USER,
    password: indexerEnv.DB_PASSWORD,
    ssl: indexerEnv.DB_SSL,
  });
  logger.info("Database initialized");

  // Initialize Redis
  const redisConfig = {
    host: indexerEnv.REDIS_HOST,
    port: indexerEnv.REDIS_PORT,
    password: indexerEnv.REDIS_PASSWORD,
  };
  initializeCache(redisConfig);
  initializeQueues(redisConfig);
  logger.info("Redis and queues initialized");

  // Create Horizon client and indexer
  const horizon = new HorizonClient(indexerEnv);
  const indexer = new StellarIndexer(horizon, indexerEnv, logger);

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Shutdown signal received");
    indexer.stop();
    try {
      await disconnectDatabase();
      await disconnectCache();
    } catch (err) {
      logger.error({ err }, "Error during shutdown");
    }
    process.exit(0);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));

  // Start indexer
  await indexer.start();
}

main().catch((err) => {
  logger.error({ err }, "Fatal indexer error");
  process.exit(1);
});
