import { eq, desc, asc, lt, gt, sql, count } from "drizzle-orm";
import { getDb } from "../client.js";
import { ledgers, type Ledger, type NewLedger } from "../schema/ledgers.js";

export const ledgerRepository = {
  async findBySequence(sequence: number): Promise<Ledger | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(ledgers)
      .where(eq(ledgers.sequence, sequence))
      .limit(1);
    return result[0] ?? null;
  },

  async findByHash(hash: string): Promise<Ledger | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(ledgers)
      .where(eq(ledgers.hash, hash))
      .limit(1);
    return result[0] ?? null;
  },

  async findLatest(): Promise<Ledger | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(ledgers)
      .orderBy(desc(ledgers.sequence))
      .limit(1);
    return result[0] ?? null;
  },

  async findMany(options: {
    limit: number;
    cursor?: number;
    order?: "asc" | "desc";
  }): Promise<Ledger[]> {
    const db = getDb();
    const { limit, cursor, order = "desc" } = options;

    const query = db.select().from(ledgers);

    if (cursor !== undefined) {
      if (order === "desc") {
        query.where(lt(ledgers.sequence, cursor));
      } else {
        query.where(gt(ledgers.sequence, cursor));
      }
    }

    return query
      .orderBy(
        order === "desc" ? desc(ledgers.sequence) : asc(ledgers.sequence),
      )
      .limit(limit);
  },

  async count(): Promise<number> {
    const db = getDb();
    const result = await db.select({ count: count() }).from(ledgers);
    return result[0]?.count ?? 0;
  },

  async insert(data: NewLedger): Promise<Ledger> {
    const db = getDb();
    const result = await db.insert(ledgers).values(data).returning();
    const ledger = result[0];
    if (!ledger) throw new Error("Failed to insert ledger");
    return ledger;
  },

  async insertMany(data: NewLedger[]): Promise<void> {
    if (data.length === 0) return;
    const db = getDb();
    await db.insert(ledgers).values(data).onConflictDoNothing();
  },

  async getLatestSequence(): Promise<number> {
    const db = getDb();
    const result = await db
      .select({ sequence: ledgers.sequence })
      .from(ledgers)
      .orderBy(desc(ledgers.sequence))
      .limit(1);
    return result[0]?.sequence ?? 0;
  },

  async getTotalStats(): Promise<{
    totalLedgers: number;
    totalTransactions: number;
    totalOperations: number;
  }> {
    const db = getDb();
    const result = await db
      .select({
        totalLedgers: count(),
        totalTransactions: sql<number>`sum(${ledgers.transactionCount})`,
        totalOperations: sql<number>`sum(${ledgers.operationCount})`,
      })
      .from(ledgers);
    return {
      totalLedgers: result[0]?.totalLedgers ?? 0,
      totalTransactions: result[0]?.totalTransactions ?? 0,
      totalOperations: result[0]?.totalOperations ?? 0,
    };
  },
};
