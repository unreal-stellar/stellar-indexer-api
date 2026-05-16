import {
  pgTable,
  serial,
  integer,
  varchar,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const assets = pgTable(
  "assets",
  {
    id: serial("id").primaryKey(),
    assetCode: varchar("asset_code", { length: 12 }).notNull(),
    assetIssuer: varchar("asset_issuer", { length: 56 }).notNull(),
    assetType: varchar("asset_type", { length: 20 }).notNull(),
    amount: varchar("amount", { length: 30 }).notNull().default("0"),
    numAccounts: integer("num_accounts").notNull().default(0),
    numClaimableBalances: integer("num_claimable_balances")
      .notNull()
      .default(0),
    numLiquidityPools: integer("num_liquidity_pools").notNull().default(0),
    claimableBalancesAmount: varchar("claimable_balances_amount", {
      length: 30,
    })
      .notNull()
      .default("0"),
    liquidityPoolsAmount: varchar("liquidity_pools_amount", { length: 30 })
      .notNull()
      .default("0"),
    lastUpdatedLedger: integer("last_updated_ledger").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    assetCodeIssuerIdx: index("assets_code_issuer_idx").on(
      table.assetCode,
      table.assetIssuer,
    ),
    assetCodeIdx: index("assets_code_idx").on(table.assetCode),
  }),
);

export type Asset = typeof assets.$inferSelect;
export type NewAsset = typeof assets.$inferInsert;
