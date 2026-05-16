import type { FastifyInstance } from "fastify";
import { transactionRepository } from "@stellar-indexer/db";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function transactionRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/",
    {
      schema: {
        tags: ["Transactions"],
        summary: "List transactions",
        querystring: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
            page: { type: "integer", minimum: 1, default: 1 },
            order: { type: "string", enum: ["asc", "desc"], default: "desc" },
            cursor: { type: "string" },
            successful: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      const query = request.query as Record<string, string>;
      const pagination = parsePaginationQuery(query);
      const successful =
        query["successful"] !== undefined
          ? query["successful"] === "true"
          : undefined;

      const [data, total] = await Promise.all([
        transactionRepository.findMany({
          limit: pagination.limit,
          order: pagination.order,
          successful,
        }),
        transactionRepository.count({ successful }),
      ]);

      return reply.send(
        paginatedResponse(
          data,
          buildPaginationMeta(total, pagination.page, pagination.limit),
        ),
      );
    },
  );

  app.get(
    "/:hash",
    {
      schema: {
        tags: ["Transactions"],
        summary: "Get a transaction by hash",
        params: {
          type: "object",
          required: ["hash"],
          properties: {
            hash: { type: "string", minLength: 64, maxLength: 64 },
          },
        },
      },
    },
    async (request, reply) => {
      const { hash } = request.params as { hash: string };
      const tx = await transactionRepository.findByHash(hash);
      if (!tx) throw new NotFoundError("Transaction", hash);
      return reply.send(successResponse(tx));
    },
  );
}
