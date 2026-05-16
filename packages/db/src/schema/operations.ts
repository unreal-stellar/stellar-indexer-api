import {
  pgTable,
  serial,
  integer,
  varchar,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const operations = pgTable(
  "operations",
  {
    id: serial("id").primaryKey(),
    operationId: varchar("operation_id", { length: 30 }).notNull().unique(),
    transactionHash: varchar("transaction_hash", { length: 64 }).notNull(),
    ledgerSequence: integer("ledger_sequence").notNull(),
    type: varchar("type", { length: 60 }).notNull(),
    typeI: integer("type_i").notNull(),
    sourceAccount: varchar("source_account", { length: 56 }).notNull(),
    details: jsonb("details"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
  },
  (table) => ({
    transactionHashIdx: index("operations_transaction_hash_idx").on(
      table.transactionHash,
    ),
    sourceAccountIdx: index("operations_source_account_idx").on(
      table.sourceAccount,
    ),
    typeIdx: index("operations_type_idx").on(table.type),
    ledgerSequenceIdx: index("operations_ledger_sequence_idx").on(
      table.ledgerSequence,
    ),
  }),
);

export type Operation = typeof operations.$inferSelect;
export type NewOperation = typeof operations.$inferInsert;
