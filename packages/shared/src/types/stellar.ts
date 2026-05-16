export interface StellarLedger {
  sequence: number;
  hash: string;
  prevHash: string;
  transactionCount: number;
  operationCount: number;
  closedAt: string;
  totalCoins: string;
  feePool: string;
  baseFeeInStroops: number;
  baseReserveInStroops: number;
  maxTxSetSize: number;
  protocolVersion: number;
}

export interface StellarTransaction {
  id: string;
  hash: string;
  ledger: number;
  createdAt: string;
  sourceAccount: string;
  sourceAccountSequence: string;
  feeCharged: string;
  maxFee: string;
  operationCount: number;
  envelopeXdr: string;
  resultXdr: string;
  resultMetaXdr: string;
  successful: boolean;
  memo?: string;
  memoType?: string;
  signatures: string[];
  pagingToken: string;
}

export interface StellarOperation {
  id: string;
  pagingToken: string;
  transactionSuccessful: boolean;
  sourceAccount: string;
  type: string;
  typeI: number;
  createdAt: string;
  transactionHash: string;
}

export interface StellarAccount {
  accountId: string;
  sequence: string;
  subentryCount: number;
  inflationDest?: string;
  homeDomain?: string;
  lastModifiedLedger: number;
  thresholds: {
    lowThreshold: number;
    medThreshold: number;
    highThreshold: number;
  };
  flags: {
    authRequired: boolean;
    authRevocable: boolean;
    authImmutable: boolean;
    authClawbackEnabled: boolean;
  };
  balances: StellarBalance[];
  signers: StellarSigner[];
}

export interface StellarBalance {
  balance: string;
  assetType: string;
  assetCode?: string;
  assetIssuer?: string;
  limit?: string;
  buyingLiabilities?: string;
  sellingLiabilities?: string;
}

export interface StellarSigner {
  weight: number;
  key: string;
  type: string;
}

export interface StellarAsset {
  assetType: string;
  assetCode: string;
  assetIssuer: string;
  amount: string;
  numAccounts: number;
  numClaimableBalances: number;
  numLiquidityPools: number;
  claimableBalancesAmount: string;
  liquidityPoolsAmount: string;
  pagingToken: string;
}

export interface HorizonResponse<T> {
  _links: {
    self: { href: string };
    next?: { href: string };
    prev?: { href: string };
  };
  _embedded: {
    records: T[];
  };
}
