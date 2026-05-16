import Link from "next/link";
import { Activity } from "lucide-react";

export function Header() {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-lg"
        >
          <Activity className="h-5 w-5 text-primary" />
          Stellar Indexer
        </Link>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            Dashboard
          </Link>
          <Link
            href="/transactions"
            className="hover:text-foreground transition-colors"
          >
            Transactions
          </Link>
          <Link
            href="/accounts"
            className="hover:text-foreground transition-colors"
          >
            Accounts
          </Link>
          <Link
            href="/assets"
            className="hover:text-foreground transition-colors"
          >
            Assets
          </Link>
          <Link
            href="/ledgers"
            className="hover:text-foreground transition-colors"
          >
            Ledgers
          </Link>
        </nav>
      </div>
    </header>
  );
}
