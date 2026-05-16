import {
  metrics,
  type Meter,
  type Counter,
  type Histogram,
  type ObservableGauge,
} from "@opentelemetry/api";

let meter: Meter;

export function initializeMetrics(
  meterName = "stellar-indexer",
  version = "1.0.0",
): Meter {
  meter = metrics.getMeter(meterName, version);
  return meter;
}

export function getMeter(): Meter {
  if (!meter) {
    meter = metrics.getMeter("stellar-indexer");
  }
  return meter;
}

export interface StellarMetrics {
  ledgersIndexed: Counter;
  transactionsProcessed: Counter;
  operationsProcessed: Counter;
  indexingErrors: Counter;
  apiRequests: Counter;
  apiLatency: Histogram;
  wsConnections: ObservableGauge;
  queueDepth: ObservableGauge;
  indexingLag: Histogram;
  dbQueryDuration: Histogram;
  cacheHitRate: Counter;
  cacheMissRate: Counter;
}

let stellarMetrics: StellarMetrics | null = null;

export function createStellarMetrics(): StellarMetrics {
  const m = getMeter();

  stellarMetrics = {
    ledgersIndexed: m.createCounter("stellar.ledgers.indexed", {
      description: "Total number of ledgers indexed",
    }),
    transactionsProcessed: m.createCounter("stellar.transactions.processed", {
      description: "Total transactions processed",
    }),
    operationsProcessed: m.createCounter("stellar.operations.processed", {
      description: "Total operations processed",
    }),
    indexingErrors: m.createCounter("stellar.indexing.errors", {
      description: "Total indexing errors",
    }),
    apiRequests: m.createCounter("stellar.api.requests", {
      description: "Total API requests",
    }),
    apiLatency: m.createHistogram("stellar.api.latency", {
      description: "API request latency in milliseconds",
      unit: "ms",
    }),
    wsConnections: m.createObservableGauge("stellar.ws.connections", {
      description: "Active WebSocket connections",
    }),
    queueDepth: m.createObservableGauge("stellar.queue.depth", {
      description: "Queue job depth",
    }),
    indexingLag: m.createHistogram("stellar.indexing.lag", {
      description: "Indexing lag in seconds",
      unit: "s",
    }),
    dbQueryDuration: m.createHistogram("stellar.db.query.duration", {
      description: "Database query duration in milliseconds",
      unit: "ms",
    }),
    cacheHitRate: m.createCounter("stellar.cache.hits", {
      description: "Cache hits",
    }),
    cacheMissRate: m.createCounter("stellar.cache.misses", {
      description: "Cache misses",
    }),
  };

  return stellarMetrics;
}

export function getStellarMetrics(): StellarMetrics {
  if (!stellarMetrics) {
    return createStellarMetrics();
  }
  return stellarMetrics;
}
