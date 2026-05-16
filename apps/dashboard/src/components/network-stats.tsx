import { getNetworkStats } from "@/lib/api";
import { StatCard } from "./stat-card";
import { Layers, ArrowLeftRight, Users, Coins } from "lucide-react";

export async function NetworkStats() {
  const stats = await getNetworkStats();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard
        title="Total Ledgers"
        value={stats.totalLedgers.toLocaleString()}
        icon={<Layers className="h-4 w-4" />}
        description="Indexed ledgers"
      />
      <StatCard
        title="Transactions"
        value={stats.totalTransactions.toLocaleString()}
        icon={<ArrowLeftRight className="h-4 w-4" />}
        description={`Avg ${stats.avgTxPerLedger.toFixed(1)} per ledger`}
      />
      <StatCard
        title="Accounts"
        value={stats.totalAccounts.toLocaleString()}
        icon={<Users className="h-4 w-4" />}
        description="Tracked accounts"
      />
      <StatCard
        title="Assets"
        value={stats.totalAssets.toLocaleString()}
        icon={<Coins className="h-4 w-4" />}
        description="Unique assets"
      />
    </div>
  );
}
