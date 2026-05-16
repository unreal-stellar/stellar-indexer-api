import type { FastifyInstance } from "fastify";
import { accountRepository, transactionRepository } from "@stellar-indexer/db";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError, ValidationError } from "../../utils/errors.js";
import { StellarAddressSchema } from "@stellar-indexer/shared";

export async function accountRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/",
    {
      schema: {
        tags: ["Accounts"],
        summary: "List accounts",
        querystring: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
            page: { type: "integer", minimum: 1, default: 1 },
            order: { type: "string", enum: ["asc", "desc"], default: "desc" },
          },
        },
      },
    },
    async (request, reply) => {
      const pagination = parsePaginationQuery(
        request.query as Record<string, string>,
      );
      const [data, total] = await Promise.all([
        accountRepository.findMany({
          limit: pagination.limit,
          page: pagination.page,
          order: pagination.order,
        }),
        accountRepository.count(),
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
    "/:accountId",
    {
      schema: {
        tags: ["Accounts"],
        summary: "Get an account by ID",
        params: {
          type: "object",
          required: ["accountId"],
          properties: {
            accountId: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const { accountId } = request.params as { accountId: string };

      const parsed = StellarAddressSchema.safeParse(accountId);
      if (!parsed.success) {
        throw new ValidationError("Invalid Stellar account address format");
      }

      const account = await accountRepository.findById(accountId);
      if (!account) throw new NotFoundError("Account", accountId);
      return reply.send(successResponse(account));
    },
  );

  app.get(
    "/:accountId/transactions",
    {
      schema: {
        tags: ["Accounts"],
        summary: "Get transactions for an account",
        params: {
          type: "object",
          required: ["accountId"],
          properties: { accountId: { type: "string" } },
        },
        querystring: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
            page: { type: "integer", minimum: 1, default: 1 },
            order: { type: "string", enum: ["asc", "desc"], default: "desc" },
          },
        },
      },
    },
    async (request, reply) => {
      const { accountId } = request.params as { accountId: string };
      const pagination = parsePaginationQuery(
        request.query as Record<string, string>,
      );

      const parsed = StellarAddressSchema.safeParse(accountId);
      if (!parsed.success) {
        throw new ValidationError("Invalid Stellar account address format");
      }

      const data = await transactionRepository.findByAccount(accountId, {
        limit: pagination.limit,
        order: pagination.order,
      });

      return reply.send(
        paginatedResponse(
          data,
          buildPaginationMeta(data.length, pagination.page, pagination.limit),
        ),
      );
    },
  );
}
