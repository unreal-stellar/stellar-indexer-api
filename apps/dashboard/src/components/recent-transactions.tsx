import { getRecentTransactions } from "@/lib/api";
import Link from "next/link";

export async function RecentTransactions() {
  const transactions = await getRecentTransactions(10);

  return (
    <div className="rounded-lg border bg-card">
      <div className="p-5 border-b">
        <h3 className="font-semibold">Recent Transactions</h3>
      </div>
      <div className="divide-y">
        {transactions.map((tx) => (
          <div
            key={tx.hash}
            className="px-5 py-3 flex items-center justify-between text-sm hover:bg-muted/40 transition-colors"
          >
            <div className="flex flex-col gap-0.5">
              <Link
                href={`/transactions/${tx.hash}`}
                className="font-mono text-xs text-primary hover:underline"
              >
                {tx.hash.slice(0, 16)}…{tx.hash.slice(-8)}
              </Link>
              <span className="text-muted-foreground text-xs">
                Ledger {tx.ledgerSequence} · {tx.operationCount} op
                {tx.operationCount !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  tx.successful
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                }`}
              >
                {tx.successful ? "Success" : "Failed"}
              </span>
              <span className="text-muted-foreground text-xs">
                {new Date(tx.createdAt).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
        {transactions.length === 0 && (
          <div className="px-5 py-8 text-center text-muted-foreground text-sm">
            No transactions indexed yet
          </div>
        )}
      </div>
    </div>
  );
}
