"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Plug, PlugZap, Trash2 } from "lucide-react";

const WS_URL =
  typeof window !== "undefined"
    ? (process.env["NEXT_PUBLIC_WS_URL"] ?? "ws://localhost:3001")
    : "ws://localhost:3001";

const CHANNELS = ["transactions", "accounts", "assets", "ledgers"] as const;
type Channel = (typeof CHANNELS)[number];

interface Message {
  id: number;
  channel: Channel;
  data: string;
  receivedAt: string;
}

export function WebSocketTester() {
  const [connected, setConnected] = useState(false);
  const [subscribed, setSubscribed] = useState<Set<Channel>>(new Set());
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const msgId = useRef(0);

  const connect = useCallback(() => {
    if (wsRef.current) return;
    setError(null);
    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        // Re-subscribe to previously subscribed channels
        setSubscribed((prev) => {
          prev.forEach((ch) =>
            ws.send(JSON.stringify({ type: "subscribe", channel: ch })),
          );
          return prev;
        });
      };

      ws.onmessage = (event) => {
        try {
          const raw = event.data as string;
          const parsed = JSON.parse(raw) as {
            channel?: string;
            data?: unknown;
          };
          const channel = (parsed.channel ?? "unknown") as Channel;
          setMessages((prev) => [
            {
              id: ++msgId.current,
              channel,
              data: JSON.stringify(parsed.data ?? parsed, null, 2),
              receivedAt: new Date().toLocaleTimeString(),
            },
            ...prev.slice(0, 99), // keep last 100
          ]);
        } catch {
          // non-JSON message, ignore
        }
      };

      ws.onerror = () =>
        setError(
          "WebSocket error — is the websocket server running on " +
            WS_URL +
            "?",
        );
      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const disconnect = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
    setConnected(false);
  }, []);

  const toggleChannel = useCallback((channel: Channel) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    setSubscribed((prev) => {
      const next = new Set(prev);
      if (next.has(channel)) {
        next.delete(channel);
        ws.send(JSON.stringify({ type: "unsubscribe", channel }));
      } else {
        next.add(channel);
        ws.send(JSON.stringify({ type: "subscribe", channel }));
      }
      return next;
    });
  }, []);

  // Cleanup on unmount
  useEffect(
    () => () => {
      wsRef.current?.close();
    },
    [],
  );

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Controls */}
      <div className="border-b border-gray-800 p-4 flex items-center gap-4">
        <span className="text-sm font-mono text-gray-400">{WS_URL}</span>
        <div className="flex items-center gap-2">
          <div
            className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-400 animate-pulse" : "bg-gray-600"}`}
          />
          <span className="text-xs text-gray-400">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>
        <button
          onClick={connected ? disconnect : connect}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
            connected
              ? "bg-red-900/50 text-red-400 hover:bg-red-900"
              : "bg-emerald-900/50 text-emerald-400 hover:bg-emerald-900"
          }`}
        >
          {connected ? (
            <PlugZap className="h-3.5 w-3.5" />
          ) : (
            <Plug className="h-3.5 w-3.5" />
          )}
          {connected ? "Disconnect" : "Connect"}
        </button>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-400 transition-colors ml-auto"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Channel subscriptions */}
      <div className="border-b border-gray-800 p-4 flex items-center gap-3">
        <span className="text-xs text-gray-400">Channels:</span>
        {CHANNELS.map((ch) => (
          <button
            key={ch}
            onClick={() => toggleChannel(ch)}
            disabled={!connected}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              subscribed.has(ch)
                ? "bg-blue-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {ch}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="px-4 py-2 bg-red-950/50 border-b border-red-900 text-red-400 text-xs">
          {error}
        </div>
      )}

      {/* Message stream */}
      <div className="flex-1 overflow-auto p-4 space-y-2">
        {messages.length === 0 ? (
          <p className="text-gray-600 text-sm">
            {connected
              ? "Subscribe to a channel to start receiving messages…"
              : "Connect and subscribe to a WebSocket channel to stream live events."}
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-md border border-gray-800 bg-gray-900 overflow-hidden"
            >
              <div className="flex items-center gap-3 px-3 py-1.5 bg-gray-800/50 border-b border-gray-800">
                <span className="text-xs text-blue-400 font-medium">
                  {msg.channel}
                </span>
                <span className="text-xs text-gray-500 ml-auto">
                  {msg.receivedAt}
                </span>
              </div>
              <pre className="response-body text-gray-300 p-3 text-xs whitespace-pre-wrap">
                {msg.data}
              </pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
