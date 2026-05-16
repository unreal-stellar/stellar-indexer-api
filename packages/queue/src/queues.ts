import { Queue, type QueueOptions } from "bullmq";
import { QUEUE_NAMES } from "@stellar-indexer/shared";

export interface QueueConnection {
  host: string;
  port: number;
  password?: string;
}

let connection: QueueConnection;

export function initializeQueues(redisConnection: QueueConnection): void {
  connection = redisConnection;
}

const defaultJobOptions: QueueOptions["defaultJobOptions"] = {
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 2000,
  },
  removeOnComplete: { count: 1000 },
  removeOnFail: { count: 500 },
};

function createQueue<T>(name: string): Queue<T> {
  if (!connection)
    throw new Error("Queues not initialized. Call initializeQueues() first.");
  return new Queue<T>(name, {
    connection,
    defaultJobOptions,
  });
}

export interface LedgerJob {
  sequence: number;
  hash: string;
  closedAt: string;
}

export interface TransactionJob {
  hash: string;
  ledgerSequence: number;
  envelopeXdr: string;
}

export interface AccountSyncJob {
  accountId: string;
  reason: "new" | "updated" | "manual";
}

export interface AssetSyncJob {
  assetCode: string;
  assetIssuer: string;
}

export interface AnalyticsAggregationJob {
  period: "hourly" | "daily" | "weekly";
  timestamp: number;
}

export const queues = {
  ledger: () => createQueue<LedgerJob>(QUEUE_NAMES.LEDGER_INDEXER),
  transaction: () =>
    createQueue<TransactionJob>(QUEUE_NAMES.TRANSACTION_PROCESSOR),
  accountSync: () => createQueue<AccountSyncJob>(QUEUE_NAMES.ACCOUNT_SYNC),
  assetSync: () => createQueue<AssetSyncJob>(QUEUE_NAMES.ASSET_SYNC),
  analytics: () =>
    createQueue<AnalyticsAggregationJob>(QUEUE_NAMES.ANALYTICS_AGGREGATION),
};
