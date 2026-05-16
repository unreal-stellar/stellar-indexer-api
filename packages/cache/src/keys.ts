export const CACHE_KEYS = {
  ledger: (sequence: number) => `ledger:${sequence}`,
  ledgerLatest: () => "ledger:latest",
  transaction: (hash: string) => `tx:${hash}`,
  account: (accountId: string) => `account:${accountId}`,
  asset: (code: string, issuer: string) => `asset:${code}:${issuer}`,
  assetList: (page: number, limit: number) => `assets:list:${page}:${limit}`,
  apiKey: (key: string) => `api_key:${key}`,
  rateLimit: (identifier: string, window: string) =>
    `rl:${identifier}:${window}`,
  analytics: {
    txVolume: (period: string) => `analytics:tx_volume:${period}`,
    activeAccounts: (period: string) => `analytics:active_accounts:${period}`,
    assetStats: (code: string, period: string) =>
      `analytics:asset:${code}:${period}`,
    networkStats: (period: string) => `analytics:network:${period}`,
    operationCounts: (period: string) => `analytics:ops:${period}`,
  },
} as const;
