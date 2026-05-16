import type { FastifyRequest, FastifyReply } from "fastify";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";
import { apiKeyRepository } from "@stellar-indexer/db";
import { UnauthorizedError, ForbiddenError } from "../utils/errors.js";
import type { AuthPayload } from "@stellar-indexer/shared";

declare module "fastify" {
  interface FastifyRequest {
    auth?: AuthPayload;
  }
}

const authPlugin: FastifyPluginAsync = async (fastify) => {
  fastify.decorate(
    "authenticate",
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const apiKey = request.headers["x-api-key"] as string | undefined;

        if (apiKey) {
          const keyRecord = await apiKeyRepository.findByKey(apiKey);
          if (!keyRecord) {
            throw new UnauthorizedError("Invalid API key");
          }

          if (keyRecord.expiresAt && keyRecord.expiresAt < new Date()) {
            throw new UnauthorizedError("API key expired");
          }

          request.auth = {
            sub: keyRecord.ownerId ?? keyRecord.id.toString(),
            type: "api_key",
            permissions: (keyRecord.permissions as string[]) ?? [],
            iat: Math.floor(Date.now() / 1000),
            exp: keyRecord.expiresAt
              ? Math.floor(keyRecord.expiresAt.getTime() / 1000)
              : Math.floor(Date.now() / 1000) + 86400 * 365,
          };

          void apiKeyRepository.markUsed(keyRecord.id);
          return;
        }

        // JWT auth
        await request.jwtVerify();
        request.auth = request.user as AuthPayload;
      } catch (err) {
        if (err instanceof UnauthorizedError) {
          reply.status(401).send(err.toJSON());
          return;
        }
        reply.status(401).send({
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            statusCode: 401,
          },
          timestamp: new Date().toISOString(),
        });
      }
    },
  );
};

export const authenticate = fp(authPlugin);

export function requirePermission(permission: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!request.auth) {
      reply.status(401).send({ error: "Unauthorized" });
      return;
    }
    if (
      !request.auth.permissions.includes(permission) &&
      !request.auth.permissions.includes("*")
    ) {
      const err = new ForbiddenError(`Missing permission: ${permission}`);
      reply.status(403).send(err.toJSON());
    }
  };
}
