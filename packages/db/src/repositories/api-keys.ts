import { eq, and, gt } from "drizzle-orm";
import { createHash } from "node:crypto";
import { getDb } from "../client.js";
import { apiKeys, type ApiKey, type NewApiKey } from "../schema/api-keys.js";

export const apiKeyRepository = {
  findByKey: async (key: string): Promise<ApiKey | null> => {
    const db = getDb();
    const hashedKey = createHash("sha256").update(key).digest("hex");
    const result = await db
      .select()
      .from(apiKeys)
      .where(and(eq(apiKeys.hashedKey, hashedKey), eq(apiKeys.isActive, true)))
      .limit(1);
    return result[0] ?? null;
  },

  findById: async (id: number): Promise<ApiKey | null> => {
    const db = getDb();
    const result = await db
      .select()
      .from(apiKeys)
      .where(eq(apiKeys.id, id))
      .limit(1);
    return result[0] ?? null;
  },

  insert: async (data: NewApiKey): Promise<ApiKey> => {
    const db = getDb();
    const result = await db.insert(apiKeys).values(data).returning();
    const apiKey = result[0];
    if (!apiKey) throw new Error("Failed to insert API key");
    return apiKey;
  },

  markUsed: async (id: number): Promise<void> => {
    const db = getDb();
    await db
      .update(apiKeys)
      .set({ lastUsedAt: new Date() })
      .where(eq(apiKeys.id, id));
  },

  revoke: async (id: number): Promise<void> => {
    const db = getDb();
    await db
      .update(apiKeys)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(apiKeys.id, id));
  },
};
