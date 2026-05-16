export const APP_NAME = "stellar-indexer-api";
export const APP_VERSION = "1.0.0";

export const STELLAR_NETWORKS = {
  MAINNET: "Public Global Stellar Network ; September 2015",
  TESTNET: "Test SDF Network ; September 2015",
  FUTURENET: "Test SDF Future Network ; October 2022",
} as const;

export const PAGINATION_DEFAULTS = {
  LIMIT: 20,
  MAX_LIMIT: 200,
  ORDER: "desc" as const,
} as const;

export const QUEUE_NAMES = {
  LEDGER_INDEXER: "ledger-indexer",
  TRANSACTION_PROCESSOR: "transaction-processor",
  ACCOUNT_SYNC: "account-sync",
  ASSET_SYNC: "asset-sync",
  ANALYTICS_AGGREGATION: "analytics-aggregation",
} as const;

export const CACHE_TTL = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 3600,
  DAY: 86400,
} as const;

export const API_VERSIONS = {
  V1: "v1",
} as const;

export const WEBSOCKET_CHANNELS = {
  TRANSACTIONS: "transactions",
  ACCOUNTS: "accounts",
  ASSETS: "assets",
  LEDGERS: "ledgers",
} as const;

export const OPERATION_TYPES = {
  CREATE_ACCOUNT: "create_account",
  PAYMENT: "payment",
  PATH_PAYMENT_STRICT_RECEIVE: "path_payment_strict_receive",
  PATH_PAYMENT_STRICT_SEND: "path_payment_strict_send",
  MANAGE_SELL_OFFER: "manage_sell_offer",
  MANAGE_BUY_OFFER: "manage_buy_offer",
  CREATE_PASSIVE_SELL_OFFER: "create_passive_sell_offer",
  SET_OPTIONS: "set_options",
  CHANGE_TRUST: "change_trust",
  ALLOW_TRUST: "allow_trust",
  ACCOUNT_MERGE: "account_merge",
  MANAGE_DATA: "manage_data",
  BUMP_SEQUENCE: "bump_sequence",
  CREATE_CLAIMABLE_BALANCE: "create_claimable_balance",
  CLAIM_CLAIMABLE_BALANCE: "claim_claimable_balance",
  BEGIN_SPONSORING_FUTURE_RESERVES: "begin_sponsoring_future_reserves",
  END_SPONSORING_FUTURE_RESERVES: "end_sponsoring_future_reserves",
  REVOKE_SPONSORSHIP: "revoke_sponsorship",
  CLAWBACK: "clawback",
  SET_TRUST_LINE_FLAGS: "set_trust_line_flags",
  LIQUIDITY_POOL_DEPOSIT: "liquidity_pool_deposit",
  LIQUIDITY_POOL_WITHDRAW: "liquidity_pool_withdraw",
  INVOKE_HOST_FUNCTION: "invoke_host_function",
} as const;

export const ASSET_TYPES = {
  NATIVE: "native",
  CREDIT_ALPHANUM4: "credit_alphanum4",
  CREDIT_ALPHANUM12: "credit_alphanum12",
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;
