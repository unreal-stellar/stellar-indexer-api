import type { FastifyInstance } from "fastify";
import { ledgerRoutes } from "./ledgers.js";
import { transactionRoutes } from "./transactions.js";
import { accountRoutes } from "./accounts.js";
import { assetRoutes } from "./assets.js";
import { analyticsRoutes } from "./analytics.js";

export async function v1Routes(app: FastifyInstance): Promise<void> {
  await app.register(ledgerRoutes, { prefix: "/ledgers" });
  await app.register(transactionRoutes, { prefix: "/transactions" });
  await app.register(accountRoutes, { prefix: "/accounts" });
  await app.register(assetRoutes, { prefix: "/assets" });
  await app.register(analyticsRoutes, { prefix: "/analytics" });
}
