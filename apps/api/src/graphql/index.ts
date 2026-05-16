import type { FastifyInstance } from "fastify";
import mercurius from "mercurius";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers/index.js";

export async function registerGraphQL(app: FastifyInstance): Promise<void> {
  await app.register(mercurius, {
    schema: typeDefs,
    resolvers,
    graphiql: true,
    path: "/graphql",
    subscription: true,
  });
}
