import { getWorkers } from "@/lib/api";

export async function WorkerStatus() {
  let workers;
  try {
    workers = await getWorkers();
  } catch {
    workers = [];
  }

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-gray-100 mb-4">Workers</h2>
      <div className="space-y-2">
        {workers.length > 0 ? (
          workers.map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between bg-gray-800 rounded-md px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`h-2 w-2 rounded-full flex-shrink-0 ${
                    w.status === "active"
                      ? "bg-emerald-400 animate-pulse"
                      : w.status === "stalled"
                        ? "bg-red-400"
                        : "bg-gray-500"
                  }`}
                />
                <div>
                  <span className="text-gray-300 font-mono">{w.queue}</span>
                  <span className="text-gray-500 ml-2 text-xs">
                    #{w.id.slice(0, 8)}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span>{w.processedCount} processed</span>
                {w.failedCount > 0 && (
                  <span className="text-red-400">{w.failedCount} failed</span>
                )}
                <span
                  className={`capitalize px-2 py-0.5 rounded-full border text-xs font-medium ${
                    w.status === "active"
                      ? "text-emerald-400 border-emerald-800"
                      : w.status === "stalled"
                        ? "text-red-400 border-red-800"
                        : "text-gray-400 border-gray-700"
                  }`}
                >
                  {w.status}
                </span>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm text-center py-6">
            No worker data available
          </p>
        )}
      </div>
    </div>
  );
}
