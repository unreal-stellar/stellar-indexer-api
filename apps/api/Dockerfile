FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# Pruner stage — isolate api workspace
FROM base AS pruner
WORKDIR /app
RUN pnpm add -g turbo
COPY . .
RUN turbo prune @stellar-indexer/api --docker

# Installer stage — install dependencies
FROM base AS installer
WORKDIR /app
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# Builder stage — build the app
FROM base AS builder
WORKDIR /app
COPY --from=installer /app/node_modules ./node_modules
COPY --from=pruner /app/out/full/ .
COPY turbo.json turbo.json
RUN pnpm turbo run build --filter=@stellar-indexer/api

# Runner stage — minimal production image
FROM node:20-alpine AS runner
RUN addgroup --system --gid 1001 nodejs && \
  adduser --system --uid 1001 stellar
WORKDIR /app

COPY --from=builder --chown=stellar:nodejs /app/apps/api/dist ./apps/api/dist
COPY --from=builder --chown=stellar:nodejs /app/packages/*/dist ./packages/
COPY --from=builder --chown=stellar:nodejs /app/node_modules ./node_modules

USER stellar
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

CMD ["node", "apps/api/dist/server.js"]
