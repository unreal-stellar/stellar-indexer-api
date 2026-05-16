import { Horizon, Networks } from "@stellar/stellar-sdk";
import type { IndexerEnv } from "./config.js";
import type {
  StellarLedger,
  StellarTransaction,
} from "@stellar-indexer/shared";

const NETWORK_URLS: Record<string, string> = {
  mainnet: "https://horizon.stellar.org",
  testnet: "https://horizon-testnet.stellar.org",
  futurenet: "https://horizon-futurenet.stellar.org",
};

export class HorizonClient {
  private readonly server: Horizon.Server;

  constructor(env: Pick<IndexerEnv, "STELLAR_NETWORK" | "HORIZON_URL">) {
    const url =
      env.HORIZON_URL ??
      NETWORK_URLS[env.STELLAR_NETWORK] ??
      NETWORK_URLS["testnet"]!;
    this.server = new Horizon.Server(url, {
      allowHttp: !url.startsWith("https"),
    });
  }

  async getLatestLedger(): Promise<StellarLedger> {
    const record = await this.server.ledgers().order("desc").limit(1).call();
    const ledger = record.records[0];
    if (!ledger) throw new Error("No ledgers returned from Horizon");
    return this.mapLedger(ledger);
  }

  async getLedgerBySequence(sequence: number): Promise<StellarLedger> {
    const ledger = await this.server.ledgers().ledger(sequence).call();
    return this.mapLedger(ledger);
  }

  async getLedgerRange(
    fromSequence: number,
    toSequence: number,
  ): Promise<StellarLedger[]> {
    const results: StellarLedger[] = [];
    let cursor: string | undefined;

    let page = await this.server
      .ledgers()
      .cursor(String(fromSequence - 1))
      .order("asc")
      .limit(Math.min(toSequence - fromSequence + 1, 200))
      .call();

    while (page.records.length > 0) {
      for (const record of page.records) {
        if (record.sequence > toSequence) break;
        results.push(this.mapLedger(record));
      }
      if (results.length >= toSequence - fromSequence + 1) break;
      page = await page.next();
    }

    return results;
  }

  async getTransactionsForLedger(
    sequence: number,
  ): Promise<StellarTransaction[]> {
    const page = await this.server
      .transactions()
      .forLedger(sequence)
      .limit(200)
      .call();

    return page.records.map((r) => this.mapTransaction(r));
  }

  private mapLedger(record: Horizon.ServerApi.LedgerRecord): StellarLedger {
    return {
      sequence: record.sequence,
      hash: record.hash,
      prevHash: record.prev_hash,
      transactionCount:
        record.successful_transaction_count + record.failed_transaction_count,
      operationCount: record.operation_count,
      closedAt: record.closed_at,
      totalCoins: record.total_coins,
      feePool: record.fee_pool,
      baseFeeInStroops: record.base_fee_in_stroops,
      baseReserveInStroops: record.base_reserve_in_stroops,
      maxTxSetSize: record.max_tx_set_size,
      protocolVersion: record.protocol_version,
    };
  }

  private mapTransaction(
    record: Horizon.ServerApi.TransactionRecord,
  ): StellarTransaction {
    return {
      id: record.id,
      hash: record.hash,
      ledger: record.ledger_attr,
      createdAt: record.created_at,
      sourceAccount: record.source_account,
      sourceAccountSequence: record.source_account_sequence,
      feeCharged: String(record.fee_charged),
      maxFee: String(record.max_fee),
      operationCount: record.operation_count,
      envelopeXdr: record.envelope_xdr,
      resultXdr: record.result_xdr,
      resultMetaXdr: record.result_meta_xdr,
      successful: record.successful,
      memo: record.memo,
      memoType: record.memo_type,
      signatures: record.signatures,
      pagingToken: record.paging_token,
    };
  }
}
