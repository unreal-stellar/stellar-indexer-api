import {
  pgTable,
  serial,
  integer,
  varchar,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const ledgers = pgTable(
  "ledgers",
  {
    id: serial("id").primaryKey(),
    sequence: integer("sequence").notNull().unique(),
    hash: varchar("hash", { length: 64 }).notNull().unique(),
    prevHash: varchar("prev_hash", { length: 64 }).notNull(),
    transactionCount: integer("transaction_count").notNull().default(0),
    operationCount: integer("operation_count").notNull().default(0),
    closedAt: timestamp("closed_at", { withTimezone: true }).notNull(),
    totalCoins: varchar("total_coins", { length: 30 }).notNull(),
    feePool: varchar("fee_pool", { length: 30 }).notNull(),
    baseFeeInStroops: integer("base_fee_in_stroops").notNull(),
    baseReserveInStroops: integer("base_reserve_in_stroops").notNull(),
    maxTxSetSize: integer("max_tx_set_size").notNull(),
    protocolVersion: integer("protocol_version").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    sequenceIdx: index("ledgers_sequence_idx").on(table.sequence),
    closedAtIdx: index("ledgers_closed_at_idx").on(table.closedAt),
  }),
);

export type Ledger = typeof ledgers.$inferSelect;
export type NewLedger = typeof ledgers.$inferInsert;
