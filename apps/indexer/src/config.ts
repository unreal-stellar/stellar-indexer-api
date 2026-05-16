import { z } from "zod";

const IndexerEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "staging", "production", "test"])
    .default("development"),

  // Database
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_NAME: z.string().default("stellar_indexer"),
  DB_USER: z.string().default("postgres"),
  DB_PASSWORD: z.string().min(1),
  DB_SSL: z.coerce.boolean().default(false),

  // Redis
  REDIS_HOST: z.string().default("localhost"),
  REDIS_PORT: z.coerce.number().int().positive().default(6379),
  REDIS_PASSWORD: z.string().optional(),

  // Stellar / Horizon
  STELLAR_NETWORK: z
    .enum(["mainnet", "testnet", "futurenet"])
    .default("testnet"),
  HORIZON_URL: z.string().url().optional(),
  START_LEDGER: z.coerce.number().int().default(0),
  LEDGER_POLLING_INTERVAL_MS: z.coerce.number().int().default(5000),
  BATCH_SIZE: z.coerce.number().int().default(100),

  // Logging
  LOG_LEVEL: z
    .enum(["fatal", "error", "warn", "info", "debug", "trace"])
    .default("info"),
});

function loadEnv() {
  const result = IndexerEnvSchema.safeParse(process.env);
  if (!result.success) {
    const missing = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid indexer environment variables:\n${missing}`);
  }
  return result.data;
}

export const indexerEnv = loadEnv();
export type IndexerEnv = typeof indexerEnv;
