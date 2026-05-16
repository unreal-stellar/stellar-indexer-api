import type { FastifyInstance } from "fastify";
import { ledgerRepository } from "@stellar-indexer/db";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function ledgerRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/",
    {
      schema: {
        tags: ["Ledgers"],
        summary: "List ledgers",
        querystring: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
            page: { type: "integer", minimum: 1, default: 1 },
            order: { type: "string", enum: ["asc", "desc"], default: "desc" },
            cursor: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const pagination = parsePaginationQuery(
        request.query as Record<string, string>,
      );
      const [data, total] = await Promise.all([
        ledgerRepository.findMany({
          limit: pagination.limit,
          order: pagination.order,
        }),
        ledgerRepository.count(),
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
    "/latest",
    {
      schema: {
        tags: ["Ledgers"],
        summary: "Get the latest indexed ledger",
      },
    },
    async (request, reply) => {
      const ledger = await ledgerRepository.findLatest();
      if (!ledger) throw new NotFoundError("Ledger");
      return reply.send(successResponse(ledger));
    },
  );

  app.get(
    "/:sequence",
    {
      schema: {
        tags: ["Ledgers"],
        summary: "Get a ledger by sequence number",
        params: {
          type: "object",
          required: ["sequence"],
          properties: {
            sequence: { type: "integer", minimum: 1 },
          },
        },
      },
    },
    async (request, reply) => {
      const { sequence } = request.params as { sequence: number };
      const ledger = await ledgerRepository.findBySequence(sequence);
      if (!ledger) throw new NotFoundError("Ledger", String(sequence));
      return reply.send(successResponse(ledger));
    },
  );

  app.get(
    "/stats",
    {
      schema: {
        tags: ["Ledgers"],
        summary: "Get overall ledger statistics",
      },
    },
    async (request, reply) => {
      const stats = await ledgerRepository.getTotalStats();
      return reply.send(successResponse(stats));
    },
  );
}
