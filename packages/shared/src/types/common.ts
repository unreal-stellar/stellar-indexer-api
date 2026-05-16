export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type MaybePromise<T> = T | Promise<T>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type StringRecord = Record<string, string>;
export type AnyRecord = Record<string, unknown>;
export type EnvType = "development" | "staging" | "production" | "test";
export type StellarNetwork = "mainnet" | "testnet" | "futurenet";
