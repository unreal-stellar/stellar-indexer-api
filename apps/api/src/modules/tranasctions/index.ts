import type { FastifyInstance } from "fastify";
import { transactionRepository } from "@stellar-indexer/db";
import { getOrSet, CACHE_KEYS } from "@stellar-indexer/cache";
import { CACHE_TTL } from "@stellar-indexer/shared";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function registerTransactionsModule(
  app: FastifyInstance,
): Promise<void> {
  /**
   * GET /v1/transactions — paginated list
   */
  app.get("/", async (request, reply) => {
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
  });

  /**
   * GET /v1/transactions/:hash
   */
  app.get("/:hash", async (request, reply) => {
    const { hash } = request.params as { hash: string };
    const cacheKey = CACHE_KEYS.transaction(hash);

    const tx = await getOrSet(
      cacheKey,
      () => transactionRepository.findByHash(hash),
      CACHE_TTL.LONG,
    );

    if (!tx) throw new NotFoundError("Transaction", hash);
    return reply.send(successResponse(tx));
  });

  /**
   * GET /v1/transactions/:hash/operations
   */
  app.get("/:hash/operations", async (request, reply) => {
    const { hash } = request.params as { hash: string };
    const tx = await transactionRepository.findByHash(hash);
    if (!tx) throw new NotFoundError("Transaction", hash);
    // Operations would be fetched from operation repository in full implementation
    return reply.send(
      successResponse({ transactionHash: hash, operations: [] }),
    );
  });
}
