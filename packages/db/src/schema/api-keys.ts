import {
  pgTable,
  serial,
  varchar,
  boolean,
  timestamp,
  jsonb,
  text,
  index,
} from "drizzle-orm/pg-core";

export const apiKeys = pgTable(
  "api_keys",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 128 }).notNull().unique(),
    name: varchar("name", { length: 100 }).notNull(),
    hashedKey: varchar("hashed_key", { length: 64 }).notNull().unique(),
    ownerId: varchar("owner_id", { length: 56 }),
    permissions: jsonb("permissions").notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    metadata: jsonb("metadata"),
    description: text("description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    keyIdx: index("api_keys_key_idx").on(table.key),
    hashedKeyIdx: index("api_keys_hashed_key_idx").on(table.hashedKey),
    ownerIdIdx: index("api_keys_owner_id_idx").on(table.ownerId),
  }),
);

export type ApiKey = typeof apiKeys.$inferSelect;
export type NewApiKey = typeof apiKeys.$inferInsert;
