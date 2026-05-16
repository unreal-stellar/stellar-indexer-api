import type { FastifyInstance } from "fastify";
import { assetRepository } from "@stellar-indexer/db";
import {
  parsePaginationQuery,
  successResponse,
  paginatedResponse,
  buildPaginationMeta,
} from "../../utils/pagination.js";
import { NotFoundError } from "../../utils/errors.js";

export async function assetRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    "/",
    {
      schema: {
        tags: ["Assets"],
        summary: "List assets",
        querystring: {
          type: "object",
          properties: {
            limit: { type: "integer", minimum: 1, maximum: 200, default: 20 },
            page: { type: "integer", minimum: 1, default: 1 },
            order: { type: "string", enum: ["asc", "desc"], default: "desc" },
            search: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const query = request.query as Record<string, string>;
      const pagination = parsePaginationQuery(query);

      const [data, total] = await Promise.all([
        assetRepository.findMany({
          limit: pagination.limit,
          page: pagination.page,
          order: pagination.order,
          search: query["search"],
        }),
        assetRepository.count({ search: query["search"] }),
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
    "/:code/:issuer",
    {
      schema: {
        tags: ["Assets"],
        summary: "Get an asset by code and issuer",
        params: {
          type: "object",
          required: ["code", "issuer"],
          properties: {
            code: { type: "string" },
            issuer: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const { code, issuer } = request.params as {
        code: string;
        issuer: string;
      };
      const asset = await assetRepository.findByCodeAndIssuer(
        code.toUpperCase(),
        issuer,
      );
      if (!asset) throw new NotFoundError("Asset", `${code}:${issuer}`);
      return reply.send(successResponse(asset));
    },
  );

  app.get(
    "/:code",
    {
      schema: {
        tags: ["Assets"],
        summary: "Get assets by code",
        params: {
          type: "object",
          required: ["code"],
          properties: { code: { type: "string" } },
        },
      },
    },
    async (request, reply) => {
      const { code } = request.params as { code: string };
      const data = await assetRepository.findByCode(code.toUpperCase());
      return reply.send(successResponse(data));
    },
  );
}
