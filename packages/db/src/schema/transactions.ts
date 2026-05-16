import {
  pgTable,
  serial,
  integer,
  varchar,
  boolean,
  timestamp,
  text,
  index,
} from "drizzle-orm/pg-core";

export const transactions = pgTable(
  "transactions",
  {
    id: serial("id").primaryKey(),
    hash: varchar("hash", { length: 64 }).notNull().unique(),
    ledgerSequence: integer("ledger_sequence").notNull(),
    sourceAccount: varchar("source_account", { length: 56 }).notNull(),
    sourceAccountSequence: varchar("source_account_sequence", {
      length: 20,
    }).notNull(),
    feeCharged: varchar("fee_charged", { length: 20 }).notNull(),
    maxFee: varchar("max_fee", { length: 20 }).notNull(),
    operationCount: integer("operation_count").notNull().default(0),
    successful: boolean("successful").notNull().default(false),
    envelopeXdr: text("envelope_xdr").notNull(),
    resultXdr: text("result_xdr").notNull(),
    resultMetaXdr: text("result_meta_xdr").notNull(),
    memo: varchar("memo", { length: 512 }),
    memoType: varchar("memo_type", { length: 20 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    indexedAt: timestamp("indexed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    hashIdx: index("transactions_hash_idx").on(table.hash),
    ledgerSequenceIdx: index("transactions_ledger_sequence_idx").on(
      table.ledgerSequence,
    ),
    sourceAccountIdx: index("transactions_source_account_idx").on(
      table.sourceAccount,
    ),
    createdAtIdx: index("transactions_created_at_idx").on(table.createdAt),
  }),
);

export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
