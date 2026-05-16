import type { FastifyInstance } from "fastify";
import { accountRepository } from "@stellar-indexer/db";
import { getOrSet, CACHE_KEYS, del } from "@stellar-indexer/cache";
import { CACHE_TTL } from "@stellar-indexer/shared";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function registerAccountsModule(
  app: FastifyInstance,
): Promise<void> {
  /**
   * GET /v1/accounts — paginated list
   */
  app.get("/", async (request, reply) => {
    const pagination = parsePaginationQuery(
      request.query as Record<string, string>,
    );
    const cacheKey = CACHE_KEYS.account(
      `list:${pagination.page}:${pagination.limit}:${pagination.order}`,
    );

    const result = await getOrSet(
      cacheKey,
      async () => {
        const [data, total] = await Promise.all([
          accountRepository.findMany({
            limit: pagination.limit,
            page: pagination.page,
            order: pagination.order,
          }),
          accountRepository.count(),
        ]);
        return { data, total };
      },
      CACHE_TTL.SHORT,
    );

    return reply.send(
      paginatedResponse(
        result.data,
        buildPaginationMeta(result.total, pagination.page, pagination.limit),
      ),
    );
  });

  /**
   * GET /v1/accounts/:accountId — single account by Stellar address
   */
  app.get("/:accountId", async (request, reply) => {
    const { accountId } = request.params as { accountId: string };
    const cacheKey = CACHE_KEYS.account(accountId);

    const account = await getOrSet(
      cacheKey,
      () => accountRepository.findById(accountId),
      CACHE_TTL.MEDIUM,
    );

    if (!account) throw new NotFoundError("Account", accountId);
    return reply.send(successResponse(account));
  });

  /**
   * GET /v1/accounts/:accountId/balances
   */
  app.get("/:accountId/balances", async (request, reply) => {
    const { accountId } = request.params as { accountId: string };
    const account = await accountRepository.findById(accountId);
    if (!account) throw new NotFoundError("Account", accountId);
    return reply.send(
      successResponse({ accountId, balances: account.balances }),
    );
  });
}
