"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#84cc16",
  "#f97316",
];

interface OperationData {
  type: string;
  count: number;
  percentage: number;
}

interface Props {
  data: OperationData[];
}

export function OperationDistributionClient({ data }: Props) {
  const top = data.slice(0, 8);
  return (
    <div className="rounded-lg border bg-card p-5">
      <h3 className="font-semibold mb-4">Operation Types</h3>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={top}
            cx="50%"
            cy="50%"
            outerRadius={80}
            dataKey="count"
            nameKey="type"
            label={({
              type,
              percentage,
            }: {
              type: string;
              percentage: number;
            }) => `${type.replace(/_/g, " ")} ${percentage.toFixed(1)}%`}
            labelLine={false}
          >
            {top.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => [
              value.toLocaleString(),
              name,
            ]}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
