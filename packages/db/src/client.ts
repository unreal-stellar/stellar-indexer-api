import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema/index.js";

export type DatabaseClient = ReturnType<typeof drizzle<typeof schema>>;

let db: DatabaseClient | null = null;
let sql: postgres.Sql | null = null;

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  maxConnections?: number;
  idleTimeout?: number;
}

export function createDatabaseClient(config: DatabaseConfig): DatabaseClient {
  sql = postgres({
    host: config.host,
    port: config.port,
    database: config.database,
    username: config.username,
    password: config.password,
    ssl: config.ssl ? "require" : false,
    max: config.maxConnections ?? 10,
    idle_timeout: config.idleTimeout ?? 30,
    connect_timeout: 10,
  });

  return drizzle(sql, { schema });
}

export function getDb(): DatabaseClient {
  if (!db) {
    throw new Error(
      "Database not initialized. Call initializeDatabase() first.",
    );
  }
  return db;
}

export function initializeDatabase(config: DatabaseConfig): DatabaseClient {
  db = createDatabaseClient(config);
  return db;
}

export async function disconnectDatabase(): Promise<void> {
  if (sql) {
    await sql.end();
    sql = null;
    db = null;
  }
}
