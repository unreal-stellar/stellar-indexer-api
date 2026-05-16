export const typeDefs = /* GraphQL */ `
  scalar DateTime

  type Query {
    # Ledger queries
    ledger(sequence: Int!): Ledger
    ledgers(limit: Int, cursor: String, order: Order): LedgerConnection!
    latestLedger: Ledger

    # Transaction queries
    transaction(hash: String!): Transaction
    transactions(
      limit: Int
      cursor: String
      order: Order
      account: String
      successful: Boolean
    ): TransactionConnection!

    # Account queries
    account(accountId: String!): Account
    accounts(limit: Int, page: Int, order: Order): AccountConnection!
    accountTransactions(
      accountId: String!
      limit: Int
      order: Order
    ): TransactionConnection!

    # Asset queries
    asset(code: String!, issuer: String!): Asset
    assets(
      limit: Int
      page: Int
      search: String
      order: Order
    ): AssetConnection!

    # Analytics
    networkStats: NetworkStats!
    transactionVolume(
      period: VolumeperiodEnum
      limit: Int
    ): [TransactionVolumePeriod!]!
    operationDistribution: [OperationTypeCount!]!
  }

  type Subscription {
    ledgerIndexed: Ledger!
    transactionProcessed(account: String): Transaction!
    assetUpdated(code: String): Asset!
  }

  enum Order {
    asc
    desc
  }

  enum VolumeperiodEnum {
    hourly
    daily
    weekly
  }

  type PageInfo {
    total: Int!
    limit: Int!
    page: Int!
    hasMore: Boolean!
    totalPages: Int!
    nextCursor: String
  }

  type Ledger {
    id: Int!
    sequence: Int!
    hash: String!
    prevHash: String!
    transactionCount: Int!
    operationCount: Int!
    closedAt: DateTime!
    totalCoins: String!
    feePool: String!
    baseFeeInStroops: Int!
    baseReserveInStroops: Int!
    protocolVersion: Int!
    createdAt: DateTime!
    transactions(limit: Int): [Transaction!]!
  }

  type LedgerConnection {
    data: [Ledger!]!
    pagination: PageInfo!
  }

  type Transaction {
    id: Int!
    hash: String!
    ledgerSequence: Int!
    sourceAccount: String!
    feeCharged: String!
    maxFee: String!
    operationCount: Int!
    successful: Boolean!
    memo: String
    memoType: String
    createdAt: DateTime!
    ledger: Ledger
  }

  type TransactionConnection {
    data: [Transaction!]!
    pagination: PageInfo!
  }

  type Account {
    id: Int!
    accountId: String!
    sequence: String!
    subentryCount: Int!
    homeDomain: String
    lastModifiedLedger: Int!
    balances: [Balance!]!
    updatedAt: DateTime!
  }

  type Balance {
    balance: String!
    assetType: String!
    assetCode: String
    assetIssuer: String
    limit: String
  }

  type AccountConnection {
    data: [Account!]!
    pagination: PageInfo!
  }

  type Asset {
    id: Int!
    assetCode: String!
    assetIssuer: String!
    assetType: String!
    amount: String!
    numAccounts: Int!
    lastUpdatedLedger: Int!
    updatedAt: DateTime!
  }

  type AssetConnection {
    data: [Asset!]!
    pagination: PageInfo!
  }

  type NetworkStats {
    totalLedgers: Int!
    totalTransactions: Int!
    totalOperations: Int!
    totalAccounts: Int!
    totalAssets: Int!
    avgTxPerLedger: Float!
    latestLedgerSequence: Int!
  }

  type TransactionVolumePeriod {
    period: String!
    count: Int!
    successfulCount: Int!
    failedCount: Int!
  }

  type OperationTypeCount {
    type: String!
    count: Int!
    percentage: Float!
  }
`;
