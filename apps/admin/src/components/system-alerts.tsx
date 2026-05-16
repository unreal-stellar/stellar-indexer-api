import { getAlerts } from "@/lib/api";

const levelStyles: Record<string, string> = {
  info: "border-l-blue-500 bg-blue-950/30",
  warning: "border-l-amber-500 bg-amber-950/30",
  error: "border-l-red-500 bg-red-950/30",
  critical: "border-l-red-600 bg-red-950/50",
};

const levelBadge: Record<string, string> = {
  info: "text-blue-400",
  warning: "text-amber-400",
  error: "text-red-400",
  critical: "text-red-300 font-bold",
};

export async function SystemAlerts() {
  let alerts;
  try {
    alerts = await getAlerts();
  } catch {
    alerts = [];
  }

  const activeAlerts = alerts.filter((a) => !a.resolvedAt);

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-100">System Alerts</h2>
        {activeAlerts.length > 0 && (
          <span className="text-xs bg-red-900/50 text-red-400 px-2 py-0.5 rounded-full">
            {activeAlerts.length} active
          </span>
        )}
      </div>
      <div className="space-y-2">
        {activeAlerts.length > 0 ? (
          activeAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`border-l-4 rounded-r-md px-4 py-3 ${levelStyles[alert.level] ?? levelStyles.info}`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-semibold uppercase tracking-wide ${levelBadge[alert.level] ?? "text-gray-400"}`}
                >
                  {alert.level}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(alert.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-gray-200 mt-1">{alert.message}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                Service: {alert.service}
              </p>
            </div>
          ))
        ) : (
          <div className="flex items-center gap-2 text-emerald-400 text-sm py-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            All systems operational
          </div>
        )}
      </div>
    </div>
  );
}
