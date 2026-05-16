import type { FastifyInstance } from "fastify";
import {
  getNetworkStats,
  getTransactionVolume,
  getOperationTypeDistribution,
} from "@stellar-indexer/analytics";
import { successResponse } from "../../utils/pagination.js";

export async function registerAnalyticsModule(
  app: FastifyInstance,
): Promise<void> {
  /**
   * GET /v1/analytics/network — overall network statistics
   */
  app.get("/network", async (_request, reply) => {
    const stats = await getNetworkStats();
    return reply.send(successResponse(stats));
  });

  /**
   * GET /v1/analytics/transactions/volume — transaction volume over time
   */
  app.get(
    "/transactions/volume",
    {
      schema: {
        querystring: {
          type: "object",
          properties: {
            period: {
              type: "string",
              enum: ["hourly", "daily", "weekly"],
              default: "daily",
            },
            limit: { type: "integer", minimum: 1, maximum: 200, default: 24 },
          },
        },
      },
    },
    async (request, reply) => {
      const { period = "daily", limit = 24 } = request.query as {
        period?: "hourly" | "daily" | "weekly";
        limit?: number;
      };
      const data = await getTransactionVolume(period, limit);
      return reply.send(successResponse(data));
    },
  );

  /**
   * GET /v1/analytics/operations/distribution — operation type breakdown
   */
  app.get("/operations/distribution", async (_request, reply) => {
    const data = await getOperationTypeDistribution();
    return reply.send(successResponse(data));
  });
}
