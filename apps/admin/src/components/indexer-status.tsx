import { getHealth } from "@/lib/api";

export async function IndexerStatus() {
  const health = await getHealth().catch(() => null);

  const indexer = health?.services?.indexer;
  const statusColor =
    indexer?.status === "ok"
      ? "bg-emerald-500"
      : indexer?.status === "degraded"
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-gray-100 mb-4">Indexer Health</h2>
      <div className="grid grid-cols-3 gap-4">
        {health
          ? Object.entries(health.services).map(([name, svc]) => (
              <div
                key={name}
                className="flex items-center gap-3 bg-gray-800 rounded-md p-3"
              >
                <div
                  className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                    svc.status === "ok"
                      ? "bg-emerald-400"
                      : svc.status === "degraded"
                        ? "bg-amber-400"
                        : "bg-red-400"
                  }`}
                />
                <div>
                  <div className="text-sm font-medium capitalize">{name}</div>
                  {svc.latencyMs !== undefined && (
                    <div className="text-xs text-gray-400">
                      {svc.latencyMs}ms
                    </div>
                  )}
                </div>
              </div>
            ))
          : Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-md bg-gray-800 animate-pulse"
              />
            ))}
      </div>
      {health && (
        <div className="mt-3 text-xs text-gray-500">
          API v{health.version} · Last checked{" "}
          {new Date(health.timestamp).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
}
