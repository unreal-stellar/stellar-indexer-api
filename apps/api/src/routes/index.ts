import type { FastifyInstance } from "fastify";
import { v1Routes } from "./v1/index.js";
import { APP_VERSION, APP_NAME } from "@stellar-indexer/shared";

export async function registerRoutes(app: FastifyInstance): Promise<void> {
  // Health check (no auth required)
  app.get(
    "/health",
    {
      schema: {
        tags: ["System"],
        summary: "Health check endpoint",
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              version: { type: "string" },
              timestamp: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      return reply.send({
        status: "ok",
        name: APP_NAME,
        version: APP_VERSION,
        timestamp: new Date().toISOString(),
      });
    },
  );

  // Versioned API routes
  await app.register(v1Routes, { prefix: "/v1" });
}
