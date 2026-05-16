import { eq, desc, asc, lt, gt, count, and, ilike } from "drizzle-orm";
import { getDb } from "../client.js";
import {
  transactions,
  type Transaction,
  type NewTransaction,
} from "../schema/transactions.js";

export const transactionRepository = {
  async findByHash(hash: string): Promise<Transaction | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(transactions)
      .where(eq(transactions.hash, hash))
      .limit(1);
    return result[0] ?? null;
  },

  async findByLedgerSequence(
    sequence: number,
    limit = 50,
  ): Promise<Transaction[]> {
    const db = getDb();
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.ledgerSequence, sequence))
      .limit(limit);
  },

  async findByAccount(
    accountId: string,
    options: { limit: number; cursor?: string; order?: "asc" | "desc" },
  ): Promise<Transaction[]> {
    const db = getDb();
    const { limit, order = "desc" } = options;

    const conditions = [eq(transactions.sourceAccount, accountId)];

    return db
      .select()
      .from(transactions)
      .where(and(...conditions))
      .orderBy(
        order === "desc"
          ? desc(transactions.createdAt)
          : asc(transactions.createdAt),
      )
      .limit(limit);
  },

  async findMany(options: {
    limit: number;
    cursor?: string;
    order?: "asc" | "desc";
    successful?: boolean;
  }): Promise<Transaction[]> {
    const db = getDb();
    const { limit, order = "desc" } = options;
    const conditions: ReturnType<typeof eq>[] = [];

    if (options.successful !== undefined) {
      conditions.push(eq(transactions.successful, options.successful));
    }

    const query = db.select().from(transactions);
    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    return query
      .orderBy(
        order === "desc"
          ? desc(transactions.createdAt)
          : asc(transactions.createdAt),
      )
      .limit(limit);
  },

  async count(filters?: { successful?: boolean }): Promise<number> {
    const db = getDb();
    const conditions = [];
    if (filters?.successful !== undefined) {
      conditions.push(eq(transactions.successful, filters.successful));
    }
    const query = db.select({ count: count() }).from(transactions);
    if (conditions.length > 0) {
      query.where(and(...conditions));
    }
    const result = await query;
    return result[0]?.count ?? 0;
  },

  async insert(data: NewTransaction): Promise<Transaction> {
    const db = getDb();
    const result = await db.insert(transactions).values(data).returning();
    const tx = result[0];
    if (!tx) throw new Error("Failed to insert transaction");
    return tx;
  },

  async insertMany(data: NewTransaction[]): Promise<void> {
    if (data.length === 0) return;
    const db = getDb();
    await db.insert(transactions).values(data).onConflictDoNothing();
  },
};
