import Fastify from "fastify";
import { registerPlugins } from "./plugins/index.js";
import { registerRoutes } from "./routes/index.js";
import { registerGraphQL } from "./graphql/index.js";
import { registerWebSocketChannels } from "./services/websocket.js";
import type { Env } from "./config/env.js";
import { isAppError } from "./utils/errors.js";
import type { Logger } from "pino";

export async function createApp(env: Env, logger: Logger) {
  const app = Fastify({
    logger,
    trustProxy: true,
    ajv: {
      customOptions: {
        strict: false,
        allErrors: true,
        coerceTypes: true,
        removeAdditional: true,
      },
    },
  });

  // Global error handler
  app.setErrorHandler((error, request, reply) => {
    if (isAppError(error)) {
      return reply.status(error.statusCode).send(error.toJSON());
    }

    // Fastify validation errors
    if (error.validation) {
      return reply.status(400).send({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          statusCode: 400,
          details: error.validation,
        },
        timestamp: new Date().toISOString(),
      });
    }

    logger.error({ err: error, req: request }, "Unhandled error");
    return reply.status(500).send({
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
        statusCode: 500,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // 404 handler
  app.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: `Route ${request.method} ${request.url} not found`,
        statusCode: 404,
      },
      timestamp: new Date().toISOString(),
    });
  });

  // Register all plugins
  await registerPlugins(app, env);

  // Register GraphQL
  await registerGraphQL(app);

  // Register REST routes
  await registerRoutes(app);

  // Register WebSocket real-time channels
  await registerWebSocketChannels(app);

  return app;
}
