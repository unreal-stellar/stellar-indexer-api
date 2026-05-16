import { getQueueStats } from "@/lib/api";

export async function QueueOverview() {
  const queues = await getQueueStats().catch(
    () =>
      [] as ReturnType<typeof getQueueStats> extends Promise<infer T>
        ? T
        : never[],
  );

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-gray-100 mb-4">Queue Overview</h2>
      <div className="space-y-2">
        {Array.isArray(queues) && queues.length > 0 ? (
          queues.map((q) => (
            <div
              key={q.name}
              className="flex items-center justify-between bg-gray-800 rounded-md px-4 py-2.5 text-sm"
            >
              <span className="font-mono text-gray-300">{q.name}</span>
              <div className="flex items-center gap-4 text-xs text-gray-400">
                <span className="text-emerald-400">{q.completed} done</span>
                <span className="text-amber-400">{q.waiting} waiting</span>
                <span className="text-blue-400">{q.active} active</span>
                {q.failed > 0 && (
                  <span className="text-red-400">{q.failed} failed</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center text-gray-500 text-sm py-6">
            Queue stats unavailable — BullMQ board at{" "}
            <a href="/admin/queues" className="text-blue-400 hover:underline">
              /admin/queues
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
