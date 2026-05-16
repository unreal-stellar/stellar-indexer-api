import type {
  PaginatedResponse,
  ApiResponse,
  StellarLedger,
  StellarTransaction,
  StellarAccount,
  StellarAsset,
} from "@stellar-indexer/shared";

export interface SdkConfig {
  baseUrl: string;
  apiKey?: string;
  timeout?: number;
  retries?: number;
}

export interface LedgerParams {
  limit?: number;
  cursor?: string;
  order?: "asc" | "desc";
}

export interface TransactionParams extends LedgerParams {
  account?: string;
  successful?: boolean;
}

export interface AssetParams extends LedgerParams {
  search?: string;
}

export class StellarIndexerClient {
  private readonly baseUrl: string;
  private readonly apiKey?: string;
  private readonly timeout: number;

  constructor(config: SdkConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.apiKey = config.apiKey;
    this.timeout = config.timeout ?? 30_000;
  }

  private async request<T>(
    path: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}`);

    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };

    if (this.apiKey) {
      headers["X-API-Key"] = this.apiKey;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url.toString(), {
        headers,
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(
          error.message ?? `HTTP ${response.status}: ${response.statusText}`,
        );
      }

      return response.json() as Promise<T>;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Ledger methods
  getLedgers(
    params?: LedgerParams,
  ): Promise<ApiResponse<PaginatedResponse<StellarLedger>>> {
    return this.request(
      "/api/v1/ledgers",
      params as Record<string, string | number | boolean | undefined>,
    );
  }

  getLedger(sequence: number): Promise<ApiResponse<StellarLedger>> {
    return this.request(`/api/v1/ledgers/${sequence}`);
  }

  // Transaction methods
  getTransactions(
    params?: TransactionParams,
  ): Promise<ApiResponse<PaginatedResponse<StellarTransaction>>> {
    return this.request(
      "/api/v1/transactions",
      params as Record<string, string | number | boolean | undefined>,
    );
  }

  getTransaction(hash: string): Promise<ApiResponse<StellarTransaction>> {
    return this.request(`/api/v1/transactions/${hash}`);
  }

  // Account methods
  getAccounts(
    params?: LedgerParams,
  ): Promise<ApiResponse<PaginatedResponse<StellarAccount>>> {
    return this.request(
      "/api/v1/accounts",
      params as Record<string, string | number | boolean | undefined>,
    );
  }

  getAccount(accountId: string): Promise<ApiResponse<StellarAccount>> {
    return this.request(`/api/v1/accounts/${accountId}`);
  }

  getAccountTransactions(
    accountId: string,
    params?: LedgerParams,
  ): Promise<ApiResponse<PaginatedResponse<StellarTransaction>>> {
    return this.request(
      `/api/v1/accounts/${accountId}/transactions`,
      params as Record<string, string | number | boolean | undefined>,
    );
  }

  // Asset methods
  getAssets(
    params?: AssetParams,
  ): Promise<ApiResponse<PaginatedResponse<StellarAsset>>> {
    return this.request(
      "/api/v1/assets",
      params as Record<string, string | number | boolean | undefined>,
    );
  }

  getAsset(code: string, issuer: string): Promise<ApiResponse<StellarAsset>> {
    return this.request(`/api/v1/assets/${code}/${issuer}`);
  }

  // Health
  health(): Promise<{ status: string; version: string }> {
    return this.request("/health");
  }
}
