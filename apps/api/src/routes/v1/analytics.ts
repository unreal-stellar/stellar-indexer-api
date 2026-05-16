import type { FastifyInstance } from "fastify";
import {
  getNetworkStats,
  getTransactionVolume,
  getOperationTypeDistribution,
} from "@stellar-indexer/analytics";
import { successResponse } from "../../utils/pagination.js";

export async function analyticsRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/network",
    {
      schema: {
        tags: ["Analytics"],
        summary: "Get overall network statistics",
      },
    },
    async (request, reply) => {
      const stats = await getNetworkStats();
      return reply.send(successResponse(stats));
    },
  );

  app.get(
    "/transactions/volume",
    {
      schema: {
        tags: ["Analytics"],
        summary: "Get transaction volume over time",
        querystring: {
          type: "object",
          properties: {
            period: {
              type: "string",
              enum: ["hourly", "daily", "weekly"],
              default: "daily",
            },
            limit: { type: "integer", minimum: 1, maximum: 168, default: 24 },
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

  app.get(
    "/operations/distribution",
    {
      schema: {
        tags: ["Analytics"],
        summary: "Get operation type distribution",
      },
    },
    async (request, reply) => {
      const data = await getOperationTypeDistribution();
      return reply.send(successResponse(data));
    },
  );
}
