import { eq, desc, asc, count, and } from "drizzle-orm";
import { getDb } from "../client.js";
import { accounts, type Account, type NewAccount } from "../schema/accounts.js";

export const accountRepository = {
  async findById(accountId: string): Promise<Account | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(accounts)
      .where(eq(accounts.accountId, accountId))
      .limit(1);
    return result[0] ?? null;
  },

  async findMany(options: {
    limit: number;
    page?: number;
    order?: "asc" | "desc";
    isActive?: boolean;
  }): Promise<Account[]> {
    const db = getDb();
    const { limit, page = 1, order = "desc", isActive } = options;
    const offset = (page - 1) * limit;
    const conditions = [];

    if (isActive !== undefined) {
      conditions.push(eq(accounts.isActive, isActive));
    }

    const query = db.select().from(accounts);
    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    return query
      .orderBy(
        order === "desc" ? desc(accounts.updatedAt) : asc(accounts.updatedAt),
      )
      .limit(limit)
      .offset(offset);
  },

  async count(filters?: { isActive?: boolean }): Promise<number> {
    const db = getDb();
    const conditions = [];
    if (filters?.isActive !== undefined) {
      conditions.push(eq(accounts.isActive, filters.isActive));
    }
    const query = db.select({ count: count() }).from(accounts);
    if (conditions.length > 0) {
      query.where(and(...conditions));
    }
    const result = await query;
    return result[0]?.count ?? 0;
  },

  async upsert(data: NewAccount): Promise<Account> {
    const db = getDb();
    const result = await db
      .insert(accounts)
      .values(data)
      .onConflictDoUpdate({
        target: accounts.accountId,
        set: {
          sequence: data.sequence,
          subentryCount: data.subentryCount,
          inflationDest: data.inflationDest,
          homeDomain: data.homeDomain,
          lastModifiedLedger: data.lastModifiedLedger,
          thresholds: data.thresholds,
          flags: data.flags,
          balances: data.balances,
          signers: data.signers,
          updatedAt: new Date(),
        },
      })
      .returning();
    const account = result[0];
    if (!account) throw new Error("Failed to upsert account");
    return account;
  },

  async upsertMany(data: NewAccount[]): Promise<void> {
    if (data.length === 0) return;
    const db = getDb();
    await db
      .insert(accounts)
      .values(data)
      .onConflictDoUpdate({
        target: accounts.accountId,
        set: {
          sequence: accounts.sequence,
          lastModifiedLedger: accounts.lastModifiedLedger,
          balances: accounts.balances,
          updatedAt: new Date(),
        },
      });
  },
};
