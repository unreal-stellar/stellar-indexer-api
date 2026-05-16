import { eq, desc, asc, count, and, ilike } from "drizzle-orm";
import { getDb } from "../client.js";
import { assets, type Asset, type NewAsset } from "../schema/assets.js";

export const assetRepository = {
  async findByCodeAndIssuer(
    code: string,
    issuer: string,
  ): Promise<Asset | null> {
    const db = getDb();
    const result = await db
      .select()
      .from(assets)
      .where(and(eq(assets.assetCode, code), eq(assets.assetIssuer, issuer)))
      .limit(1);
    return result[0] ?? null;
  },

  async findByCode(code: string): Promise<Asset[]> {
    const db = getDb();
    return db.select().from(assets).where(ilike(assets.assetCode, code));
  },

  async findMany(options: {
    limit: number;
    page?: number;
    order?: "asc" | "desc";
    search?: string;
  }): Promise<Asset[]> {
    const db = getDb();
    const { limit, page = 1, order = "desc" } = options;
    const offset = (page - 1) * limit;

    const query = db.select().from(assets);

    if (options.search) {
      query.where(ilike(assets.assetCode, `%${options.search}%`));
    }

    return query
      .orderBy(
        order === "desc" ? desc(assets.numAccounts) : asc(assets.numAccounts),
      )
      .limit(limit)
      .offset(offset);
  },

  async count(filters?: { search?: string }): Promise<number> {
    const db = getDb();
    const query = db.select({ count: count() }).from(assets);
    if (filters?.search) {
      query.where(ilike(assets.assetCode, `%${filters.search}%`));
    }
    const result = await query;
    return result[0]?.count ?? 0;
  },

  async upsert(data: NewAsset): Promise<Asset> {
    const db = getDb();
    const result = await db
      .insert(assets)
      .values(data)
      .onConflictDoUpdate({
        target: [assets.assetCode, assets.assetIssuer],
        set: {
          amount: data.amount,
          numAccounts: data.numAccounts,
          numClaimableBalances: data.numClaimableBalances,
          numLiquidityPools: data.numLiquidityPools,
          lastUpdatedLedger: data.lastUpdatedLedger,
          updatedAt: new Date(),
        },
      })
      .returning();
    const asset = result[0];
    if (!asset) throw new Error("Failed to upsert asset");
    return asset;
  },

  async upsertMany(data: NewAsset[]): Promise<void> {
    if (data.length === 0) return;
    const db = getDb();
    await db
      .insert(assets)
      .values(data)
      .onConflictDoUpdate({
        target: [assets.assetCode, assets.assetIssuer],
        set: {
          amount: assets.amount,
          numAccounts: assets.numAccounts,
          lastUpdatedLedger: assets.lastUpdatedLedger,
          updatedAt: new Date(),
        },
      });
  },
};
