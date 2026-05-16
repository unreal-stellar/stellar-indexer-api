import { WebSocketTester } from "@/components/websocket-tester";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WebSocket Tester — Stellar Indexer Playground",
};

export default function WebSocketPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 flex-shrink-0 border-r border-gray-800 bg-gray-900 flex flex-col">
        <div className="px-4 py-4 border-b border-gray-800">
          <h1 className="font-bold text-sm text-gray-100">API Playground</h1>
          <p className="text-xs text-gray-500 mt-0.5">Stellar Indexer · v1</p>
        </div>
        <nav className="p-2 space-y-0.5">
          <a
            href="/"
            className="flex items-center px-3 py-2 rounded-md text-sm text-gray-400 hover:bg-gray-800 transition-colors"
          >
            REST Explorer
          </a>
          <a
            href="/websocket"
            className="flex items-center px-3 py-2 rounded-md text-sm bg-gray-800 text-white"
          >
            WebSocket Tester
          </a>
          <a
            href="/graphql"
            className="flex items-center px-3 py-2 rounded-md text-sm text-gray-400 hover:bg-gray-800 transition-colors"
          >
            GraphQL
          </a>
        </nav>
      </aside>
      <main className="flex-1 overflow-hidden">
        <WebSocketTester />
      </main>
    </div>
  );
}
