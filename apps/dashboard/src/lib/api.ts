const API_URL =
  process.env["NEXT_PUBLIC_API_URL"] ??
  process.env["API_URL"] ??
  "http://localhost:3000";

async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}/v1${path}`, {
    next: { revalidate: 30 },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${path}`);
  }

  const json = (await res.json()) as { success: boolean; data: T };
  return json.data;
}

export interface NetworkStats {
  totalLedgers: number;
  totalTransactions: number;
  totalOperations: number;
  totalAccounts: number;
  totalAssets: number;
  avgTxPerLedger: number;
  latestLedgerSequence: number;
}

export interface TransactionVolume {
  period: string;
  count: number;
  successfulCount: number;
  failedCount: number;
}

export interface OperationDistribution {
  type: string;
  count: number;
  percentage: number;
}

export interface Transaction {
  hash: string;
  ledgerSequence: number;
  sourceAccount: string;
  operationCount: number;
  successful: boolean;
  createdAt: string;
  feeCharged: string;
}

export function getNetworkStats(): Promise<NetworkStats> {
  return apiFetch<NetworkStats>("/analytics/network");
}

export function getTransactionVolume(
  period: "hourly" | "daily" | "weekly" = "daily",
  limit = 14,
): Promise<TransactionVolume[]> {
  return apiFetch<TransactionVolume[]>(
    `/analytics/transactions/volume?period=${period}&limit=${limit}`,
  );
}

export function getOperationDistribution(): Promise<OperationDistribution[]> {
  return apiFetch<OperationDistribution[]>(
    "/analytics/operations/distribution",
  );
}

export async function getRecentTransactions(
  limit = 10,
): Promise<Transaction[]> {
  const result = await apiFetch<{ data: Transaction[] }>(
    `/transactions?limit=${limit}&order=desc`,
  );
  return Array.isArray(result)
    ? result
    : ((result as { data: Transaction[] }).data ?? []);
}
