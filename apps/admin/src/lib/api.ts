const API_URL = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000";

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate: 10 },
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const json = (await res.json()) as { success: boolean; data: T };
  return json.data;
}

export interface IndexerHealth {
  status: "running" | "stopped" | "error";
  lastIndexedSequence: number;
  lastIndexedAt: string | null;
  totalLedgersIndexed: number;
  totalTransactionsIndexed: number;
  errors: number;
  uptime: number;
}

export interface QueueStat {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: boolean;
}

export interface WorkerInfo {
  id: string;
  queue: string;
  status: "idle" | "active" | "stalled";
  processedCount: number;
  failedCount: number;
  lastHeartbeat: string;
}

export interface Alert {
  id: string;
  level: "info" | "warning" | "error" | "critical";
  message: string;
  service: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface HealthCheckResult {
  status: "ok" | "degraded" | "unhealthy";
  version: string;
  timestamp: string;
  services: {
    database: {
      status: "ok" | "degraded" | "unhealthy";
      latencyMs?: number;
      message?: string;
    };
    redis: {
      status: "ok" | "degraded" | "unhealthy";
      latencyMs?: number;
      message?: string;
    };
    indexer: {
      status: "ok" | "degraded" | "unhealthy";
      latencyMs?: number;
      message?: string;
    };
  };
}

export function getHealth(): Promise<HealthCheckResult> {
  return apiFetch<HealthCheckResult>("/health");
}

export function getIndexerHealth(): Promise<IndexerHealth> {
  return apiFetch<IndexerHealth>("/health/indexer");
}

export async function getQueueStats(): Promise<QueueStat[]> {
  return apiFetch<QueueStat[]>("/admin/queues/stats");
}

export async function getWorkers(): Promise<WorkerInfo[]> {
  return apiFetch<WorkerInfo[]>("/admin/workers");
}

export async function getAlerts(): Promise<Alert[]> {
  return apiFetch<Alert[]>("/admin/alerts");
}
