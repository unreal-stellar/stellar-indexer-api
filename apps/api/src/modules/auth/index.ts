import type { FastifyInstance } from "fastify";
import {
  signAccessToken,
  signRefreshToken,
  verifyToken,
} from "@stellar-indexer/auth";
import { hashPassword, verifyPassword } from "@stellar-indexer/auth";
import { successResponse } from "../../utils/pagination.js";
import { UnauthorizedError, ValidationError } from "../../utils/errors.js";

export async function registerAuthModule(app: FastifyInstance): Promise<void> {
  /**
   * POST /v1/auth/token — exchange credentials for a JWT access token
   *
   * In a real deployment this would validate against a user store.
   * This provides the wire-compatible contract for the auth flow.
   */
  app.post(
    "/token",
    {
      schema: {
        tags: ["Auth"],
        summary: "Exchange API key for JWT access token",
        body: {
          type: "object",
          required: ["apiKey"],
          properties: {
            apiKey: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const { apiKey } = request.body as { apiKey: string };

      if (!apiKey || typeof apiKey !== "string" || apiKey.length < 10) {
        throw new ValidationError("Invalid API key format");
      }

      // Placeholder: real implementation queries apiKeyRepository and verifies hash
      throw new UnauthorizedError("Invalid API key");
    },
  );

  /**
   * POST /v1/auth/refresh — exchange refresh token for new access token
   */
  app.post(
    "/refresh",
    {
      schema: {
        tags: ["Auth"],
        summary: "Refresh an access token",
        body: {
          type: "object",
          required: ["refreshToken"],
          properties: {
            refreshToken: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const { refreshToken } = request.body as { refreshToken: string };

      try {
        const payload = verifyToken(refreshToken);
        const newToken = signAccessToken({
          sub: payload.sub,
          type: "jwt",
          permissions: payload.permissions,
        });
        return reply.send(
          successResponse({ accessToken: newToken, expiresIn: 86400 }),
        );
      } catch {
        throw new UnauthorizedError("Invalid or expired refresh token");
      }
    },
  );

  /**
   * GET /v1/auth/me — return current auth identity
   */
  app.get(
    "/me",
    {
      onRequest: [app.authenticate],
      schema: { tags: ["Auth"], summary: "Get current authenticated identity" },
    },
    async (request, reply) => {
      return reply.send(successResponse({ auth: request.auth }));
    },
  );
}
