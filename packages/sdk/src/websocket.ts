import WebSocket from "ws";
import { WEBSOCKET_CHANNELS } from "@stellar-indexer/shared";

export type WebSocketChannel = keyof typeof WEBSOCKET_CHANNELS;

export interface WebSocketClientConfig {
  url: string;
  apiKey?: string;
  reconnect?: boolean;
  reconnectDelay?: number;
  maxReconnectAttempts?: number;
}

export type MessageHandler<T = unknown> = (data: T) => void;
export type ErrorHandler = (error: Error) => void;

export class StellarWebSocketClient {
  private ws: WebSocket | null = null;
  private readonly config: Required<WebSocketClientConfig>;
  private reconnectAttempts = 0;
  private readonly handlers = new Map<string, MessageHandler[]>();
  private readonly errorHandlers: ErrorHandler[] = [];
  private isClosed = false;

  constructor(config: WebSocketClientConfig) {
    this.config = {
      reconnect: true,
      reconnectDelay: 2000,
      maxReconnectAttempts: 10,
      apiKey: "",
      ...config,
    };
  }

  connect(): void {
    this.isClosed = false;
    const headers: Record<string, string> = {};
    if (this.config.apiKey) {
      headers["X-API-Key"] = this.config.apiKey;
    }

    this.ws = new WebSocket(this.config.url, { headers });

    this.ws.on("open", () => {
      this.reconnectAttempts = 0;
      console.log("[WS] Connected to", this.config.url);
    });

    this.ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString()) as {
          channel: string;
          payload: unknown;
        };
        const channelHandlers = this.handlers.get(message.channel);
        if (channelHandlers) {
          channelHandlers.forEach((h) => h(message.payload));
        }
      } catch {
        // ignore parse errors
      }
    });

    this.ws.on("error", (err) => {
      this.errorHandlers.forEach((h) => h(err));
    });

    this.ws.on("close", () => {
      if (!this.isClosed && this.config.reconnect) {
        this.scheduleReconnect();
      }
    });
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxReconnectAttempts) {
      console.error("[WS] Max reconnect attempts reached");
      return;
    }
    this.reconnectAttempts++;
    const delay = this.config.reconnectDelay * this.reconnectAttempts;
    setTimeout(() => this.connect(), delay);
  }

  subscribe<T>(
    channel: WebSocketChannel,
    handler: MessageHandler<T>,
  ): () => void {
    const channelName = WEBSOCKET_CHANNELS[channel];
    if (!this.handlers.has(channelName)) {
      this.handlers.set(channelName, []);
    }
    this.handlers.get(channelName)!.push(handler as MessageHandler);

    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: "subscribe", channel: channelName }));
    }

    return () => {
      const list = this.handlers.get(channelName) ?? [];
      const idx = list.indexOf(handler as MessageHandler);
      if (idx !== -1) list.splice(idx, 1);
    };
  }

  onError(handler: ErrorHandler): void {
    this.errorHandlers.push(handler);
  }

  disconnect(): void {
    this.isClosed = true;
    this.ws?.close();
    this.ws = null;
  }
}
