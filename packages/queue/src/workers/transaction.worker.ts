import { Worker, type Job } from "bullmq";
import { QUEUE_NAMES } from "@stellar-indexer/shared";
import type { TransactionJob, QueueConnection } from "../queues.js";

export type TransactionJobHandler = (job: Job<TransactionJob>) => Promise<void>;

export function createTransactionWorker(
  connection: QueueConnection,
  handler: TransactionJobHandler,
  concurrency = 10,
): Worker<TransactionJob> {
  const worker = new Worker<TransactionJob>(
    QUEUE_NAMES.TRANSACTION_PROCESSOR,
    async (job) => {
      await handler(job);
    },
    {
      connection,
      concurrency,
    },
  );

  worker.on("completed", (job) => {
    console.log(`[TxWorker] Processed tx ${job.data.hash}`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[TxWorker] Failed tx ${job?.data.hash}:`, err.message);
  });

  worker.on("error", (err) => {
    console.error("[TxWorker] Worker error:", err.message);
  });

  return worker;
}
