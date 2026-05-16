import { getDb } from "@stellar-indexer/db";
import {
  ledgers,
  transactions,
  accounts,
  assets,
  operations,
} from "@stellar-indexer/db";
import { count, sql, gte, lte, and, eq } from "drizzle-orm";
import { getOrSet, CACHE_KEYS } from "@stellar-indexer/cache";
import { CACHE_TTL } from "@stellar-indexer/shared";

export interface NetworkStats {
  totalLedgers: number;
  totalTransactions: number;
  totalOperations: number;
  totalAccounts: number;
  totalAssets: number;
  avgTxPerLedger: number;
  latestLedgerSequence: number;
}

export interface TransactionVolume {
  period: string;
  count: number;
  successfulCount: number;
  failedCount: number;
}

export interface OperationTypeDistribution {
  type: string;
  count: number;
  percentage: number;
}

export async function getNetworkStats(): Promise<NetworkStats> {
  return getOrSet(
    CACHE_KEYS.analytics.networkStats("current"),
    async () => {
      const db = getDb();

      const [ledgerStats, txCount, accountCount, assetCount, latestLedger] =
        await Promise.all([
          db
            .select({
              totalLedgers: count(),
              totalTransactions: sql<number>`sum(${ledgers.transactionCount})`,
              totalOperations: sql<number>`sum(${ledgers.operationCount})`,
            })
            .from(ledgers),
          db.select({ count: count() }).from(transactions),
          db.select({ count: count() }).from(accounts),
          db.select({ count: count() }).from(assets),
          db
            .select({ sequence: ledgers.sequence })
            .from(ledgers)
            .orderBy(sql`${ledgers.sequence} desc`)
            .limit(1),
        ]);

      const stats = ledgerStats[0] ?? {
        totalLedgers: 0,
        totalTransactions: 0,
        totalOperations: 0,
      };
      const totalLedgers = stats.totalLedgers;
      const totalTransactions = stats.totalTransactions ?? 0;

      return {
        totalLedgers,
        totalTransactions,
        totalOperations: stats.totalOperations ?? 0,
        totalAccounts: accountCount[0]?.count ?? 0,
        totalAssets: assetCount[0]?.count ?? 0,
        avgTxPerLedger: totalLedgers > 0 ? totalTransactions / totalLedgers : 0,
        latestLedgerSequence: latestLedger[0]?.sequence ?? 0,
      };
    },
    CACHE_TTL.SHORT,
  );
}

export async function getTransactionVolume(
  period: "hourly" | "daily" | "weekly",
  limit = 24,
): Promise<TransactionVolume[]> {
  const cacheKey = CACHE_KEYS.analytics.txVolume(`${period}:${limit}`);

  return getOrSet(
    cacheKey,
    async () => {
      const db = getDb();
      const truncUnit =
        period === "hourly" ? "hour" : period === "daily" ? "day" : "week";

      const result = await db.execute(sql`
        SELECT
          date_trunc(${truncUnit}, created_at) AS period,
          COUNT(*) AS total,
          COUNT(*) FILTER (WHERE successful = true) AS successful_count,
          COUNT(*) FILTER (WHERE successful = false) AS failed_count
        FROM transactions
        GROUP BY 1
        ORDER BY 1 DESC
        LIMIT ${limit}
      `);

      return (
        result as Array<{
          period: string;
          total: string;
          successful_count: string;
          failed_count: string;
        }>
      ).map((row) => ({
        period: row.period,
        count: parseInt(row.total, 10),
        successfulCount: parseInt(row.successful_count, 10),
        failedCount: parseInt(row.failed_count, 10),
      }));
    },
    CACHE_TTL.MEDIUM,
  );
}

export async function getOperationTypeDistribution(): Promise<
  OperationTypeDistribution[]
> {
  return getOrSet(
    CACHE_KEYS.analytics.operationCounts("distribution"),
    async () => {
      const db = getDb();

      const result = await db.execute(sql`
        SELECT type, COUNT(*) AS cnt
        FROM operations
        GROUP BY type
        ORDER BY cnt DESC
      `);

      const rows = result as Array<{ type: string; cnt: string }>;
      const total = rows.reduce((sum, r) => sum + parseInt(r.cnt, 10), 0);

      return rows.map((row) => ({
        type: row.type,
        count: parseInt(row.cnt, 10),
        percentage: total > 0 ? (parseInt(row.cnt, 10) / total) * 100 : 0,
      }));
    },
    CACHE_TTL.MEDIUM,
  );
}
