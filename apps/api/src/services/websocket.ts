import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { publish, CACHE_KEYS } from "@stellar-indexer/cache";
import { WEBSOCKET_CHANNELS } from "@stellar-indexer/shared";

// Real-time WebSocket channel registry
const wsConnections = new Map<string, Set<import("ws").WebSocket>>();

async function websocketPlugin(app: FastifyInstance): Promise<void> {
  const { default: websocket } = await import("@fastify/websocket");
  await app.register(websocket);

  // Channel: /ws/transactions
  app.get("/ws/transactions", { websocket: true }, (socket) => {
    const channel = WEBSOCKET_CHANNELS.TRANSACTIONS;
    if (!wsConnections.has(channel)) wsConnections.set(channel, new Set());
    wsConnections.get(channel)!.add(socket);

    socket.on("close", () => {
      wsConnections.get(channel)?.delete(socket);
    });
  });

  // Channel: /ws/ledgers
  app.get("/ws/ledgers", { websocket: true }, (socket) => {
    const channel = WEBSOCKET_CHANNELS.LEDGERS;
    if (!wsConnections.has(channel)) wsConnections.set(channel, new Set());
    wsConnections.get(channel)!.add(socket);

    socket.on("close", () => {
      wsConnections.get(channel)?.delete(socket);
    });
  });

  // Channel: /ws/accounts
  app.get("/ws/accounts", { websocket: true }, (socket) => {
    const channel = WEBSOCKET_CHANNELS.ACCOUNTS;
    if (!wsConnections.has(channel)) wsConnections.set(channel, new Set());
    wsConnections.get(channel)!.add(socket);

    socket.on("close", () => {
      wsConnections.get(channel)?.delete(socket);
    });
  });

  // Channel: /ws/assets
  app.get("/ws/assets", { websocket: true }, (socket) => {
    const channel = WEBSOCKET_CHANNELS.ASSETS;
    if (!wsConnections.has(channel)) wsConnections.set(channel, new Set());
    wsConnections.get(channel)!.add(socket);

    socket.on("close", () => {
      wsConnections.get(channel)?.delete(socket);
    });
  });
}

export const registerWebSocketChannels = fp(websocketPlugin);

export function broadcastToChannel(channel: string, data: unknown): void {
  const sockets = wsConnections.get(channel);
  if (!sockets || sockets.size === 0) return;

  const message = JSON.stringify({
    channel,
    payload: data,
    timestamp: new Date().toISOString(),
  });
  for (const socket of sockets) {
    if (socket.readyState === 1 /* OPEN */) {
      socket.send(message);
    }
  }
}

export function getActiveConnectionCount(channel?: string): number {
  if (channel) {
    return wsConnections.get(channel)?.size ?? 0;
  }
  let total = 0;
  for (const sockets of wsConnections.values()) {
    total += sockets.size;
  }
  return total;
}
