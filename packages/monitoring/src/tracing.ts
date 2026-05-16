import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import { Resource } from "@opentelemetry/resources";
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@opentelemetry/semantic-conventions";

let sdk: NodeSDK | null = null;

export interface TracingConfig {
  serviceName?: string;
  serviceVersion?: string;
  prometheusPort?: number;
  enabled?: boolean;
}

export function initializeTracing(config: TracingConfig = {}): void {
  const {
    serviceName = process.env["SERVICE_NAME"] ?? "stellar-indexer",
    serviceVersion = process.env["APP_VERSION"] ?? "1.0.0",
    prometheusPort = parseInt(process.env["PROMETHEUS_PORT"] ?? "9090", 10),
    enabled = process.env["OTEL_ENABLED"] !== "false",
  } = config;

  if (!enabled) return;

  const prometheusExporter = new PrometheusExporter({ port: prometheusPort });

  sdk = new NodeSDK({
    resource: new Resource({
      [ATTR_SERVICE_NAME]: serviceName,
      [ATTR_SERVICE_VERSION]: serviceVersion,
    }),
    metricReader: prometheusExporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        "@opentelemetry/instrumentation-fs": { enabled: false },
      }),
    ],
  });

  sdk.start();
}

export async function shutdownTracing(): Promise<void> {
  if (sdk) {
    await sdk.shutdown();
    sdk = null;
  }
}
