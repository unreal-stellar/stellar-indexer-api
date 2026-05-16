import type { FastifyInstance } from "fastify";
import { assetRepository } from "@stellar-indexer/db";
import { getOrSet, CACHE_KEYS } from "@stellar-indexer/cache";
import { CACHE_TTL } from "@stellar-indexer/shared";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function registerAssetsModule(
  app: FastifyInstance,
): Promise<void> {
  /**
   * GET /v1/assets — paginated list with optional search
   */
  app.get("/", async (request, reply) => {
    const query = request.query as Record<string, string>;
    const pagination = parsePaginationQuery(query);
    const search = query["search"] as string | undefined;

    const [data, total] = await Promise.all([
      assetRepository.findMany({
        limit: pagination.limit,
        page: pagination.page,
        order: pagination.order,
        search,
      }),
      assetRepository.count({ search }),
    ]);

    return reply.send(
      paginatedResponse(
        data,
        buildPaginationMeta(total, pagination.page, pagination.limit),
      ),
    );
  });

  /**
   * GET /v1/assets/native — XLM native asset info
   */
  app.get("/native", async (_request, reply) => {
    return reply.send(
      successResponse({
        type: "native",
        code: "XLM",
        issuer: null,
        name: "Stellar Lumens",
      }),
    );
  });

  /**
   * GET /v1/assets/:code/:issuer
   */
  app.get("/:code/:issuer", async (request, reply) => {
    const { code, issuer } = request.params as { code: string; issuer: string };
    const cacheKey = CACHE_KEYS.asset(`${code}:${issuer}`);

    const asset = await getOrSet(
      cacheKey,
      () => assetRepository.findByCodeAndIssuer(code, issuer),
      CACHE_TTL.MEDIUM,
    );

    if (!asset) throw new NotFoundError("Asset", `${code}:${issuer}`);
    return reply.send(successResponse(asset));
  });
}
