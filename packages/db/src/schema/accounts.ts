import {
  pgTable,
  serial,
  integer,
  varchar,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const accounts = pgTable(
  "accounts",
  {
    id: serial("id").primaryKey(),
    accountId: varchar("account_id", { length: 56 }).notNull().unique(),
    sequence: varchar("sequence", { length: 20 }).notNull(),
    subentryCount: integer("subentry_count").notNull().default(0),
    inflationDest: varchar("inflation_dest", { length: 56 }),
    homeDomain: varchar("home_domain", { length: 255 }),
    lastModifiedLedger: integer("last_modified_ledger").notNull(),
    thresholds: jsonb("thresholds").notNull(),
    flags: jsonb("flags").notNull(),
    balances: jsonb("balances").notNull().default([]),
    signers: jsonb("signers").notNull().default([]),
    numSponsoring: integer("num_sponsoring").notNull().default(0),
    numSponsored: integer("num_sponsored").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    accountIdIdx: index("accounts_account_id_idx").on(table.accountId),
    lastModifiedLedgerIdx: index("accounts_last_modified_ledger_idx").on(
      table.lastModifiedLedger,
    ),
  }),
);

export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
