import { ApiExplorer } from "@/components/api-explorer";

export default function PlaygroundPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar: endpoint list */}
      <aside className="w-64 flex-shrink-0 border-r border-gray-800 bg-gray-900 flex flex-col">
        <div className="px-4 py-4 border-b border-gray-800">
          <h1 className="font-bold text-sm text-gray-100">API Playground</h1>
          <p className="text-xs text-gray-500 mt-0.5">Stellar Indexer · v1</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {ENDPOINTS.map((ep) => (
            <a
              key={ep.id}
              href={`#${ep.id}`}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-gray-800 transition-colors group"
            >
              <MethodBadge method={ep.method} />
              <span className="text-gray-300 group-hover:text-white font-mono text-xs truncate">
                {ep.path}
              </span>
            </a>
          ))}
        </nav>
        <div className="px-4 py-3 border-t border-gray-800 text-xs text-gray-500">
          <a href="/docs" className="hover:text-blue-400">
            Full OpenAPI Docs →
          </a>
        </div>
      </aside>

      {/* Main: interactive explorer */}
      <main className="flex-1 overflow-hidden">
        <ApiExplorer endpoints={ENDPOINTS} />
      </main>
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: "text-emerald-400",
    POST: "text-blue-400",
    DELETE: "text-red-400",
    PUT: "text-amber-400",
  };
  return (
    <span
      className={`text-xs font-bold w-10 flex-shrink-0 ${colors[method] ?? "text-gray-400"}`}
    >
      {method}
    </span>
  );
}

export const ENDPOINTS = [
  {
    id: "health",
    method: "GET",
    path: "/health",
    description: "API health check",
    body: null,
  },
  {
    id: "list-transactions",
    method: "GET",
    path: "/v1/transactions?limit=5",
    description: "List recent transactions",
    body: null,
  },
  {
    id: "get-transaction",
    method: "GET",
    path: "/v1/transactions/{hash}",
    description: "Get a transaction by hash",
    body: null,
    params: ["hash"],
  },
  {
    id: "list-accounts",
    method: "GET",
    path: "/v1/accounts?limit=5",
    description: "List accounts",
    body: null,
  },
  {
    id: "get-account",
    method: "GET",
    path: "/v1/accounts/{accountId}",
    description: "Get an account",
    body: null,
    params: ["accountId"],
  },
  {
    id: "list-ledgers",
    method: "GET",
    path: "/v1/ledgers?limit=5",
    description: "List ledgers",
    body: null,
  },
  {
    id: "list-assets",
    method: "GET",
    path: "/v1/assets?limit=5",
    description: "List assets",
    body: null,
  },
  {
    id: "network-stats",
    method: "GET",
    path: "/v1/analytics/network",
    description: "Network statistics",
    body: null,
  },
  {
    id: "tx-volume",
    method: "GET",
    path: "/v1/analytics/transactions/volume?period=daily&limit=7",
    description: "Transaction volume",
    body: null,
  },
  {
    id: "op-distribution",
    method: "GET",
    path: "/v1/analytics/operations/distribution",
    description: "Operation type distribution",
    body: null,
  },
];
