FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS pruner
WORKDIR /app
RUN pnpm add -g turbo
COPY . .
RUN turbo prune @stellar-indexer/indexer --docker

FROM base AS installer
WORKDIR /app
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=installer /app/node_modules ./node_modules
COPY --from=pruner /app/out/full/ .
COPY turbo.json turbo.json
RUN pnpm turbo run build --filter=@stellar-indexer/indexer

FROM node:20-alpine AS runner
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 stellar
WORKDIR /app

COPY --from=builder --chown=stellar:nodejs /app/apps/indexer/dist ./apps/indexer/dist
COPY --from=builder --chown=stellar:nodejs /app/packages/*/dist ./packages/
COPY --from=builder --chown=stellar:nodejs /app/node_modules ./node_modules

USER stellar

CMD ["node", "apps/indexer/dist/index.js"]
