import { Suspense } from "react";
import { NetworkStats } from "@/components/network-stats";
import { TransactionVolumeChart } from "@/components/charts/transaction-volume";
import { OperationDistributionChart } from "@/components/charts/operation-distribution";
import { RecentTransactions } from "@/components/recent-transactions";
import { Header } from "@/components/header";

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Network Overview
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time Stellar blockchain indexing statistics
          </p>
        </div>

        <Suspense fallback={<Statsskeleton />}>
          <NetworkStats />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Suspense fallback={<ChartSkeleton />}>
            <TransactionVolumeChart />
          </Suspense>
          <Suspense fallback={<ChartSkeleton />}>
            <OperationDistributionChart />
          </Suspense>
        </div>

        <Suspense fallback={<TableSkeleton />}>
          <RecentTransactions />
        </Suspense>
      </main>
    </div>
  );
}

function Statsskeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />
      ))}
    </div>
  );
}

function ChartSkeleton() {
  return <div className="h-72 rounded-lg bg-muted animate-pulse" />;
}

function TableSkeleton() {
  return <div className="h-64 rounded-lg bg-muted animate-pulse" />;
}
