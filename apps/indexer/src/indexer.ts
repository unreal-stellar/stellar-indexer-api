import { sleep, retry, chunk } from "@stellar-indexer/shared";
import {
  ledgerRepository,
  transactionRepository,
  type NewLedger,
  type NewTransaction,
} from "@stellar-indexer/db";
import { set, CACHE_KEYS, publish } from "@stellar-indexer/cache";
import { queues, type LedgerJob } from "@stellar-indexer/queue";
import type { HorizonClient } from "./horizon.js";
import type { IndexerEnv } from "./config.js";
import type { Logger } from "pino";
import type {
  StellarLedger,
  StellarTransaction,
} from "@stellar-indexer/shared";

export interface IndexerStats {
  startedAt: Date;
  lastIndexedSequence: number;
  lastIndexedAt: Date | null;
  totalLedgersIndexed: number;
  totalTransactionsIndexed: number;
  errors: number;
}

export class StellarIndexer {
  private isRunning = false;
  private readonly stats: IndexerStats;
  private readonly ledgerQueue = queues.ledger();

  constructor(
    private readonly horizon: HorizonClient,
    private readonly env: IndexerEnv,
    private readonly logger: Logger,
  ) {
    this.stats = {
      startedAt: new Date(),
      lastIndexedSequence: 0,
      lastIndexedAt: null,
      totalLedgersIndexed: 0,
      totalTransactionsIndexed: 0,
      errors: 0,
    };
  }

  async start(): Promise<void> {
    this.isRunning = true;
    this.logger.info("Stellar indexer starting...");

    // Determine start ledger
    const dbLatestSequence = await ledgerRepository.getLatestSequence();
    const configuredStart = this.env.START_LEDGER;

    let currentSequence: number;
    if (dbLatestSequence > 0) {
      currentSequence = dbLatestSequence + 1;
      this.logger.info(
        { resumeFrom: currentSequence },
        "Resuming from last indexed ledger",
      );
    } else if (configuredStart > 0) {
      currentSequence = configuredStart;
      this.logger.info(
        { startLedger: currentSequence },
        "Starting from configured ledger",
      );
    } else {
      const latest = await this.horizon.getLatestLedger();
      currentSequence = latest.sequence - 100; // Start slightly behind
      this.logger.info(
        { startLedger: currentSequence },
        "Starting near latest ledger",
      );
    }

    this.stats.lastIndexedSequence = currentSequence - 1;

    while (this.isRunning) {
      try {
        await this.indexNextBatch(currentSequence);
        const batchEnd = currentSequence + this.env.BATCH_SIZE - 1;
        currentSequence = batchEnd + 1;
      } catch (err) {
        this.stats.errors++;
        this.logger.error(
          { err, sequence: currentSequence },
          "Error indexing batch",
        );
        await sleep(this.env.LEDGER_POLLING_INTERVAL_MS);
      }
    }
  }

  private async indexNextBatch(fromSequence: number): Promise<void> {
    const latestLedger = await retry(() => this.horizon.getLatestLedger(), {
      attempts: 3,
      delay: 2000,
    });

    if (fromSequence > latestLedger.sequence) {
      this.logger.debug(
        { fromSequence, latestSequence: latestLedger.sequence },
        "Caught up with network, waiting...",
      );
      await sleep(this.env.LEDGER_POLLING_INTERVAL_MS);
      return;
    }

    const toSequence = Math.min(
      fromSequence + this.env.BATCH_SIZE - 1,
      latestLedger.sequence,
    );

    this.logger.info({ fromSequence, toSequence }, "Indexing ledger batch");

    const ledgers = await retry(
      () => this.horizon.getLedgerRange(fromSequence, toSequence),
      { attempts: 3, delay: 2000 },
    );

    // Insert ledgers in chunks
    for (const batch of chunk(ledgers, 50)) {
      const newLedgers: NewLedger[] = batch.map((l) => this.mapLedger(l));
      await ledgerRepository.insertMany(newLedgers);
      this.stats.totalLedgersIndexed += batch.length;
    }

    // Queue each ledger for transaction indexing
    const jobs = ledgers.map((l) => ({
      name: `ledger:${l.sequence}`,
      data: {
        sequence: l.sequence,
        hash: l.hash,
        closedAt: l.closedAt,
      } satisfies LedgerJob,
    }));

    await this.ledgerQueue.addBulk(jobs);

    // Update cache with latest ledger
    if (ledgers.length > 0) {
      const last = ledgers[ledgers.length - 1]!;
      await set(CACHE_KEYS.ledgerLatest(), last, 60);
      await publish("indexer:ledger", last);
      this.stats.lastIndexedSequence = last.sequence;
      this.stats.lastIndexedAt = new Date();
    }

    this.logger.info(
      {
        fromSequence,
        toSequence,
        indexed: ledgers.length,
        totalIndexed: this.stats.totalLedgersIndexed,
      },
      "Batch complete",
    );
  }

  async indexLedgerTransactions(sequence: number): Promise<void> {
    const transactions = await retry(
      () => this.horizon.getTransactionsForLedger(sequence),
      { attempts: 3, delay: 1000 },
    );

    if (transactions.length === 0) return;

    const newTransactions: NewTransaction[] = transactions.map((t) =>
      this.mapTransaction(t),
    );

    await transactionRepository.insertMany(newTransactions);
    this.stats.totalTransactionsIndexed += transactions.length;

    // Publish real-time events
    for (const tx of transactions) {
      await publish("transactions", tx);
    }
  }

  stop(): void {
    this.isRunning = false;
    this.logger.info("Indexer stopping...");
  }

  getStats(): IndexerStats {
    return { ...this.stats };
  }

  private mapLedger(l: StellarLedger): NewLedger {
    return {
      sequence: l.sequence,
      hash: l.hash,
      prevHash: l.prevHash,
      transactionCount: l.transactionCount,
      operationCount: l.operationCount,
      closedAt: new Date(l.closedAt),
      totalCoins: l.totalCoins,
      feePool: l.feePool,
      baseFeeInStroops: l.baseFeeInStroops,
      baseReserveInStroops: l.baseReserveInStroops,
      maxTxSetSize: l.maxTxSetSize,
      protocolVersion: l.protocolVersion,
    };
  }

  private mapTransaction(t: StellarTransaction): NewTransaction {
    return {
      hash: t.hash,
      ledgerSequence: t.ledger,
      sourceAccount: t.sourceAccount,
      sourceAccountSequence: t.sourceAccountSequence,
      feeCharged: t.feeCharged,
      maxFee: t.maxFee,
      operationCount: t.operationCount,
      successful: t.successful,
      envelopeXdr: t.envelopeXdr,
      resultXdr: t.resultXdr,
      resultMetaXdr: t.resultMetaXdr,
      memo: t.memo,
      memoType: t.memoType,
      createdAt: new Date(t.createdAt),
    };
  }
}
