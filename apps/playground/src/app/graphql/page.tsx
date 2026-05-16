import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GraphQL — Stellar Indexer Playground",
};

const GRAPHQL_URL =
  process.env["NEXT_PUBLIC_GRAPHQL_URL"] ?? "http://localhost:3000/graphql";

export default function GraphQLPage() {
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
            className="flex items-center px-3 py-2 rounded-md text-sm text-gray-400 hover:bg-gray-800 transition-colors"
          >
            WebSocket Tester
          </a>
          <a
            href="/graphql"
            className="flex items-center px-3 py-2 rounded-md text-sm bg-gray-800 text-white"
          >
            GraphQL
          </a>
        </nav>
      </aside>
      <main className="flex-1 overflow-hidden flex flex-col bg-gray-950">
        <div className="border-b border-gray-800 px-6 py-4">
          <h2 className="font-semibold text-gray-100">GraphQL Explorer</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Endpoint:{" "}
            <span className="font-mono text-blue-400">{GRAPHQL_URL}</span>
          </p>
        </div>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <div className="text-4xl mb-4">⬡</div>
            <p className="text-gray-300 font-medium mb-2">Open GraphiQL</p>
            <p className="text-gray-500 text-sm mb-6">
              The API exposes a fully interactive GraphiQL IDE. Click below to
              open it in a new tab.
            </p>
            <a
              href={GRAPHQL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Open GraphiQL →
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
