import {
  ledgerRepository,
  transactionRepository,
  accountRepository,
  assetRepository,
} from "@stellar-indexer/db";
import {
  getNetworkStats,
  getTransactionVolume,
  getOperationTypeDistribution,
} from "@stellar-indexer/analytics";
import {
  parsePaginationQuery,
  buildPaginationMeta,
} from "../utils/pagination.js";

export const resolvers = {
  Query: {
    // Ledgers
    ledger: async (_: unknown, { sequence }: { sequence: number }) => {
      return ledgerRepository.findBySequence(sequence);
    },
    ledgers: async (
      _: unknown,
      args: { limit?: number; cursor?: string; order?: "asc" | "desc" },
    ) => {
      const limit = args.limit ?? 20;
      const order = args.order ?? "desc";
      const [data, total] = await Promise.all([
        ledgerRepository.findMany({ limit, order }),
        ledgerRepository.count(),
      ]);
      return { data, pagination: buildPaginationMeta(total, 1, limit) };
    },
    latestLedger: async () => {
      return ledgerRepository.findLatest();
    },

    // Transactions
    transaction: async (_: unknown, { hash }: { hash: string }) => {
      return transactionRepository.findByHash(hash);
    },
    transactions: async (
      _: unknown,
      args: {
        limit?: number;
        cursor?: string;
        order?: "asc" | "desc";
        account?: string;
        successful?: boolean;
      },
    ) => {
      const limit = args.limit ?? 20;
      const order = args.order ?? "desc";
      const [data, total] = await Promise.all([
        transactionRepository.findMany({
          limit,
          order,
          successful: args.successful,
        }),
        transactionRepository.count({ successful: args.successful }),
      ]);
      return { data, pagination: buildPaginationMeta(total, 1, limit) };
    },

    // Accounts
    account: async (_: unknown, { accountId }: { accountId: string }) => {
      return accountRepository.findById(accountId);
    },
    accounts: async (
      _: unknown,
      args: { limit?: number; page?: number; order?: "asc" | "desc" },
    ) => {
      const limit = args.limit ?? 20;
      const page = args.page ?? 1;
      const order = args.order ?? "desc";
      const [data, total] = await Promise.all([
        accountRepository.findMany({ limit, page, order }),
        accountRepository.count(),
      ]);
      return { data, pagination: buildPaginationMeta(total, page, limit) };
    },
    accountTransactions: async (
      _: unknown,
      {
        accountId,
        limit = 20,
        order = "desc",
      }: { accountId: string; limit?: number; order?: "asc" | "desc" },
    ) => {
      const data = await transactionRepository.findByAccount(accountId, {
        limit,
        order,
      });
      return { data, pagination: buildPaginationMeta(data.length, 1, limit) };
    },

    // Assets
    asset: async (
      _: unknown,
      { code, issuer }: { code: string; issuer: string },
    ) => {
      return assetRepository.findByCodeAndIssuer(code, issuer);
    },
    assets: async (
      _: unknown,
      args: {
        limit?: number;
        page?: number;
        search?: string;
        order?: "asc" | "desc";
      },
    ) => {
      const limit = args.limit ?? 20;
      const page = args.page ?? 1;
      const [data, total] = await Promise.all([
        assetRepository.findMany({ limit, page, search: args.search }),
        assetRepository.count({ search: args.search }),
      ]);
      return { data, pagination: buildPaginationMeta(total, page, limit) };
    },

    // Analytics
    networkStats: async () => getNetworkStats(),
    transactionVolume: async (
      _: unknown,
      {
        period = "daily",
        limit = 24,
      }: { period?: "hourly" | "daily" | "weekly"; limit?: number },
    ) => getTransactionVolume(period, limit),
    operationDistribution: async () => getOperationTypeDistribution(),
  },

  Ledger: {
    transactions: async (
      ledger: { sequence: number },
      { limit = 20 }: { limit?: number },
    ) => {
      return transactionRepository.findByLedgerSequence(ledger.sequence, limit);
    },
  },

  Transaction: {
    ledger: async (tx: { ledgerSequence: number }) => {
      return ledgerRepository.findBySequence(tx.ledgerSequence);
    },
  },
};
