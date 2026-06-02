"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { CategorySpend } from "@/lib/finance";
import { formatCurrency } from "@/lib/finance";

const COLORS = [
  "#157a59",
  "#22996f",
  "#45b389",
  "#7accab",
  "#aee0ca",
  "#0ea5e9",
  "#6366f1",
  "#f59e0b",
  "#ef4444",
  "#94a3b8",
];

export function SpendingByCategoryChart({
  data,
  currency = "USD",
}: {
  data: CategorySpend[];
  currency?: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-2 text-base font-semibold">Spending by category</h2>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="category"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={2}
            >
              {data.map((entry, i) => (
                <Cell key={entry.category} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatCurrency(value, currency)}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span className="text-slate-600">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
