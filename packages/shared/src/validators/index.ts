import { z } from "zod";
import { PAGINATION_DEFAULTS } from "../constants/index.js";

export const StellarAddressSchema = z
  .string()
  .regex(/^G[A-Z0-9]{55}$/, "Invalid Stellar account address");

export const StellarTransactionHashSchema = z
  .string()
  .length(64, "Transaction hash must be 64 characters")
  .regex(/^[a-fA-F0-9]+$/, "Invalid transaction hash format");

export const AssetCodeSchema = z
  .string()
  .min(1)
  .max(12)
  .regex(/^[A-Z0-9]+$/, "Asset code must be alphanumeric uppercase");

export const PaginationSchema = z.object({
  limit: z
    .number()
    .int()
    .min(1)
    .max(PAGINATION_DEFAULTS.MAX_LIMIT)
    .default(PAGINATION_DEFAULTS.LIMIT),
  cursor: z.string().optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.number().int().min(1).default(1),
});

export const ApiKeySchema = z
  .string()
  .min(32)
  .max(128)
  .regex(/^sk_[a-zA-Z0-9]+$/, "Invalid API key format");

export const CreateApiKeySchema = z.object({
  name: z.string().min(1).max(100),
  permissions: z.array(z.string()).default([]),
  expiresAt: z.string().datetime().optional(),
});

export const NetworkSchema = z.enum(["mainnet", "testnet", "futurenet"]);

export const LedgerSequenceSchema = z
  .number()
  .int()
  .positive("Ledger sequence must be a positive integer");

export type PaginationInput = z.infer<typeof PaginationSchema>;
export type CreateApiKeyInput = z.infer<typeof CreateApiKeySchema>;
