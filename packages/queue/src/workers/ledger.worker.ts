import { Worker, type Job } from "bullmq";
import { QUEUE_NAMES } from "@stellar-indexer/shared";
import type { LedgerJob, QueueConnection } from "../queues.js";

export type LedgerJobHandler = (job: Job<LedgerJob>) => Promise<void>;

export function createLedgerWorker(
  connection: QueueConnection,
  handler: LedgerJobHandler,
  concurrency = 5,
): Worker<LedgerJob> {
  const worker = new Worker<LedgerJob>(
    QUEUE_NAMES.LEDGER_INDEXER,
    async (job) => {
      await handler(job);
    },
    {
      connection,
      concurrency,
      limiter: {
        max: 10,
        duration: 1000,
      },
    },
  );

  worker.on("completed", (job) => {
    console.log(`[LedgerWorker] Completed ledger ${job.data.sequence}`);
  });

  worker.on("failed", (job, err) => {
    console.error(
      `[LedgerWorker] Failed ledger ${job?.data.sequence}:`,
      err.message,
    );
  });

  worker.on("error", (err) => {
    console.error("[LedgerWorker] Worker error:", err.message);
  });

  return worker;
}
