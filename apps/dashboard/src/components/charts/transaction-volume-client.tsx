"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TransactionVolumeData {
  period: string;
  count: number;
  successfulCount: number;
  failedCount: number;
}

interface Props {
  data: TransactionVolumeData[];
}

export function TransactionVolumeChartClient({ data }: Props) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <h3 className="font-semibold mb-4">Transaction Volume</h3>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart
          data={data}
          margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis
            dataKey="period"
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: string) =>
              new Date(v).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
              })
            }
            className="text-xs fill-muted-foreground"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            className="text-xs fill-muted-foreground"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
            labelStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Area
            type="monotone"
            dataKey="successfulCount"
            name="Successful"
            stroke="#3b82f6"
            fill="url(#successGrad)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="failedCount"
            name="Failed"
            stroke="#ef4444"
            fill="transparent"
            strokeWidth={1.5}
            strokeDasharray="4 2"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
