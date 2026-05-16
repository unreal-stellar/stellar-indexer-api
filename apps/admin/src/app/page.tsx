import { Suspense } from "react";
import { IndexerStatus } from "@/components/indexer-status";
import { QueueOverview } from "@/components/queue-overview";
import { WorkerStatus } from "@/components/worker-status";
import { SystemAlerts } from "@/components/system-alerts";

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-56 bg-gray-900 border-r border-gray-800 p-4 flex flex-col gap-1">
        <div className="flex items-center gap-2 px-2 py-3 mb-4">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-sm">Stellar Admin</span>
        </div>
        {[
          { label: "Overview", href: "/" },
          { label: "Queues", href: "/queues" },
          { label: "Workers", href: "/workers" },
          { label: "Indexer", href: "/indexer" },
          { label: "Alerts", href: "/alerts" },
          { label: "Bull Board →", href: "/admin/queues", external: true },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex items-center px-3 py-2 rounded-md text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            {item.label}
          </a>
        ))}
      </aside>

      {/* Main */}
      <main className="ml-56 p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Infrastructure Overview</h1>
          <p className="text-gray-400 text-sm mt-1">
            Queue health, worker status, and indexer progress
          </p>
        </div>

        <Suspense fallback={<Skeleton />}>
          <IndexerStatus />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Suspense fallback={<Skeleton />}>
            <QueueOverview />
          </Suspense>
          <Suspense fallback={<Skeleton />}>
            <WorkerStatus />
          </Suspense>
        </div>

        <Suspense fallback={<Skeleton />}>
          <SystemAlerts />
        </Suspense>
      </main>
    </div>
  );
}

function Skeleton() {
  return <div className="h-40 rounded-lg bg-gray-800 animate-pulse" />;
}
