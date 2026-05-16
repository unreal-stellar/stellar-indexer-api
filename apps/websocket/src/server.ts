import { WebSocketServer, type WebSocket } from "ws";
import { createRedisClient, type RedisConfig } from "@stellar-indexer/cache";
import { WEBSOCKET_CHANNELS } from "@stellar-indexer/shared";
import type { Logger } from "pino";

export type WsChannel =
  (typeof WEBSOCKET_CHANNELS)[keyof typeof WEBSOCKET_CHANNELS];

interface ChannelClient {
  ws: WebSocket;
  subscribedChannels: Set<string>;
  connectedAt: Date;
  lastPingAt: Date;
}

interface IncomingMessage {
  type: "subscribe" | "unsubscribe" | "ping";
  channel?: string;
}

export class WebSocketBroadcastServer {
  private readonly wss: WebSocketServer;
  private readonly clients = new Map<WebSocket, ChannelClient>();
  private readonly channels = new Map<string, Set<WebSocket>>();
  private subscriberClient: ReturnType<typeof createRedisClient> | null = null;

  constructor(
    private readonly port: number,
    private readonly logger: Logger,
  ) {
    this.wss = new WebSocketServer({ port });

    // Initialize channel sets for all known channels
    for (const channel of Object.values(WEBSOCKET_CHANNELS)) {
      this.channels.set(channel, new Set());
    }

    this.wss.on("connection", (ws, req) => this.handleConnection(ws, req));
    this.wss.on("error", (err) => this.logger.error({ err }, "WSS error"));

    this.logger.info({ port }, "WebSocket server started");
  }

  private handleConnection(
    ws: WebSocket,
    req: import("http").IncomingMessage,
  ): void {
    const client: ChannelClient = {
      ws,
      subscribedChannels: new Set(),
      connectedAt: new Date(),
      lastPingAt: new Date(),
    };
    this.clients.set(ws, client);

    this.logger.debug(
      { ip: req.socket.remoteAddress, total: this.clients.size },
      "Client connected",
    );

    ws.on("message", (data) => {
      try {
        const msg = JSON.parse(data.toString()) as IncomingMessage;
        this.handleMessage(ws, msg);
      } catch {
        ws.send(JSON.stringify({ type: "error", message: "Invalid JSON" }));
      }
    });

    ws.on("close", () => {
      this.handleDisconnect(ws);
    });

    ws.on("pong", () => {
      const c = this.clients.get(ws);
      if (c) c.lastPingAt = new Date();
    });

    // Send welcome message
    ws.send(
      JSON.stringify({
        type: "connected",
        channels: Object.values(WEBSOCKET_CHANNELS),
        timestamp: new Date().toISOString(),
      }),
    );
  }

  private handleMessage(ws: WebSocket, msg: IncomingMessage): void {
    const client = this.clients.get(ws);
    if (!client) return;

    switch (msg.type) {
      case "subscribe": {
        const channel = msg.channel;
        if (!channel || !this.channels.has(channel)) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: `Unknown channel: ${channel}`,
            }),
          );
          return;
        }
        client.subscribedChannels.add(channel);
        this.channels.get(channel)!.add(ws);
        ws.send(JSON.stringify({ type: "subscribed", channel }));
        this.logger.debug(
          { channel, total: this.channels.get(channel)!.size },
          "Client subscribed",
        );
        break;
      }

      case "unsubscribe": {
        const channel = msg.channel;
        if (channel) {
          client.subscribedChannels.delete(channel);
          this.channels.get(channel)?.delete(ws);
          ws.send(JSON.stringify({ type: "unsubscribed", channel }));
        }
        break;
      }

      case "ping": {
        ws.send(
          JSON.stringify({ type: "pong", timestamp: new Date().toISOString() }),
        );
        break;
      }
    }
  }

  private handleDisconnect(ws: WebSocket): void {
    const client = this.clients.get(ws);
    if (client) {
      for (const channel of client.subscribedChannels) {
        this.channels.get(channel)?.delete(ws);
      }
    }
    this.clients.delete(ws);
    this.logger.debug({ total: this.clients.size }, "Client disconnected");
  }

  broadcast(channel: string, data: unknown): void {
    const subscribers = this.channels.get(channel);
    if (!subscribers || subscribers.size === 0) return;

    const message = JSON.stringify({
      channel,
      payload: data,
      timestamp: new Date().toISOString(),
    });

    let sent = 0;
    for (const ws of subscribers) {
      if (ws.readyState === 1 /* OPEN */) {
        ws.send(message);
        sent++;
      }
    }

    this.logger.debug({ channel, sent, total: subscribers.size }, "Broadcast");
  }

  async subscribeToRedis(config: RedisConfig): Promise<void> {
    this.subscriberClient = createRedisClient({ ...config, keyPrefix: "" });
    await this.subscriberClient.connect();

    const channels = Object.values(WEBSOCKET_CHANNELS);
    await this.subscriberClient.subscribe(...channels, (message, channel) => {
      try {
        const data = JSON.parse(message);
        this.broadcast(channel, data);
      } catch {
        // ignore
      }
    });

    this.logger.info({ channels }, "Subscribed to Redis pub/sub channels");
  }

  async close(): Promise<void> {
    if (this.subscriberClient) {
      await this.subscriberClient.quit();
    }
    return new Promise((resolve) => this.wss.close(() => resolve()));
  }

  getStats() {
    return {
      totalConnections: this.clients.size,
      channelStats: Object.fromEntries(
        [...this.channels.entries()].map(([ch, subs]) => [ch, subs.size]),
      ),
    };
  }
}
