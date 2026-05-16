import type { FastifyInstance } from "fastify";
import type { Env } from "../config/env.js";
import fp from "fastify-plugin";

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (
      request: import("fastify").FastifyRequest,
      reply: import("fastify").FastifyReply,
    ) => Promise<void>;
  }
}

export async function registerPlugins(
  app: FastifyInstance,
  env: Env,
): Promise<void> {
  const { default: cors } = await import("@fastify/cors");
  const { default: helmet } = await import("@fastify/helmet");
  const { default: jwt } = await import("@fastify/jwt");
  const { default: rateLimit } = await import("@fastify/rate-limit");
  const { default: swagger } = await import("@fastify/swagger");
  const { default: swaggerUi } = await import("@fastify/swagger-ui");

  // Security headers
  await app.register(helmet, {
    contentSecurityPolicy: env.NODE_ENV === "production",
  });

  // CORS
  const corsOrigins =
    env.CORS_ORIGINS === "*" ? true : env.CORS_ORIGINS.split(",");
  await app.register(cors, {
    origin: corsOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
    credentials: true,
  });

  // JWT
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    sign: { expiresIn: env.JWT_EXPIRES_IN },
  });

  // Rate limiting
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
    errorResponseBuilder: (request, context) => ({
      success: false,
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: `Too many requests. Limit: ${context.max} per ${context.after}`,
        statusCode: 429,
      },
      timestamp: new Date().toISOString(),
    }),
  });

  // OpenAPI / Swagger
  await app.register(swagger, {
    openapi: {
      info: {
        title: "Stellar Indexer API",
        description: "Real-time Stellar blockchain indexing and analytics API",
        version: "1.0.0",
      },
      servers: [{ url: `http://${env.HOST}:${env.PORT}` }],
      components: {
        securitySchemes: {
          ApiKey: {
            type: "apiKey",
            in: "header",
            name: "X-API-Key",
          },
          BearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
  });
}
