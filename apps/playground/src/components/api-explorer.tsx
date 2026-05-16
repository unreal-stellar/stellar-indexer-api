"use client";

import { useState, useCallback, type FormEvent } from "react";
import { Send, Copy, Check } from "lucide-react";

interface Endpoint {
  id: string;
  method: string;
  path: string;
  description: string;
  body: Record<string, unknown> | null;
  params?: string[];
}

interface Props {
  endpoints: Endpoint[];
}

const API_URL =
  typeof window !== "undefined"
    ? window.location.origin.includes("localhost")
      ? "http://localhost:3000"
      : (process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:3000")
    : "http://localhost:3000";

export function ApiExplorer({ endpoints }: Props) {
  const [selected, setSelected] = useState<Endpoint>(endpoints[0]!);
  const [urlOverride, setUrlOverride] = useState(selected.path);
  const [bodyText, setBodyText] = useState(
    selected.body ? JSON.stringify(selected.body, null, 2) : "",
  );
  const [apiKey, setApiKey] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);

  const selectEndpoint = (ep: Endpoint) => {
    setSelected(ep);
    setUrlOverride(ep.path);
    setBodyText(ep.body ? JSON.stringify(ep.body, null, 2) : "");
    setResponse(null);
    setStatus(null);
    setElapsedMs(null);
  };

  const send = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setResponse(null);
      const start = Date.now();
      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (apiKey) headers["X-API-Key"] = apiKey;

        const res = await fetch(`${API_URL}${urlOverride}`, {
          method: selected.method,
          headers,
          body:
            selected.method !== "GET" && bodyText.trim() ? bodyText : undefined,
        });
        setStatus(res.status);
        setElapsedMs(Date.now() - start);
        const text = await res.text();
        try {
          setResponse(JSON.stringify(JSON.parse(text), null, 2));
        } catch {
          setResponse(text);
        }
      } catch (err) {
        setStatus(0);
        setElapsedMs(Date.now() - start);
        setResponse(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    },
    [selected, urlOverride, bodyText, apiKey],
  );

  const copyResponse = () => {
    if (response) {
      void navigator.clipboard.writeText(response);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const statusColor =
    status === null
      ? "text-gray-500"
      : status >= 200 && status < 300
        ? "text-emerald-400"
        : status >= 400
          ? "text-red-400"
          : "text-amber-400";

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Toolbar */}
      <form
        onSubmit={send}
        className="border-b border-gray-800 p-4 flex items-center gap-3"
      >
        <span className="text-xs font-bold w-14 text-center text-emerald-400 bg-emerald-950/30 border border-emerald-800 rounded px-2 py-1">
          {selected.method}
        </span>
        <input
          value={urlOverride}
          onChange={(e) => setUrlOverride(e.target.value)}
          className="flex-1 bg-gray-800 text-gray-100 text-sm font-mono rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
          placeholder="/v1/..."
        />
        <input
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="w-44 bg-gray-800 text-gray-100 text-sm font-mono rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none"
          placeholder="X-API-Key (optional)"
        />
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded transition-colors"
        >
          <Send className="h-3.5 w-3.5" />
          {loading ? "Sending…" : "Send"}
        </button>
      </form>

      {/* Body editor (for POST/PUT) */}
      {selected.method !== "GET" && (
        <div className="border-b border-gray-800 p-4">
          <label className="text-xs text-gray-400 mb-1 block">
            Request Body (JSON)
          </label>
          <textarea
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
            rows={5}
            className="w-full bg-gray-800 text-gray-100 text-sm font-mono rounded px-3 py-2 border border-gray-700 focus:border-blue-500 focus:outline-none resize-none"
            placeholder="{}"
          />
        </div>
      )}

      {/* Description */}
      <div className="px-4 py-2 border-b border-gray-800 text-xs text-gray-500">
        {selected.description}
      </div>

      {/* Response */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">Response</span>
            {status !== null && (
              <span className={`text-xs font-mono font-bold ${statusColor}`}>
                {status === 0 ? "Network Error" : `${status}`}
              </span>
            )}
            {elapsedMs !== null && (
              <span className="text-xs text-gray-500">{elapsedMs}ms</span>
            )}
          </div>
          {response && (
            <button
              onClick={copyResponse}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
            >
              {copied ? (
                <Check className="h-3 w-3 text-emerald-400" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
        </div>
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <div className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" />
              Waiting for response…
            </div>
          )}
          {!loading && response && (
            <pre className="response-body text-gray-300 whitespace-pre-wrap">
              {response}
            </pre>
          )}
          {!loading && !response && (
            <p className="text-gray-600 text-sm">
              Select an endpoint and click{" "}
              <strong className="text-gray-400">Send</strong> to see the
              response.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
