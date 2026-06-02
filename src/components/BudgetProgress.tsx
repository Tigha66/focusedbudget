import type { BudgetStatus } from "@/lib/finance";
import { formatCurrency } from "@/lib/finance";

function barColor(ratio: number): string {
  if (ratio >= 1) return "bg-red-500";
  if (ratio >= 0.8) return "bg-amber-500";
  return "bg-brand-500";
}

export function BudgetProgress({
  statuses,
  currency = "USD",
}: {
  statuses: BudgetStatus[];
  currency?: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold">Budgets this month</h2>
      <ul className="flex flex-col gap-4">
        {statuses.map(({ budget, spent, ratio }) => {
          const pct = Math.min(ratio, 1) * 100;
          return (
            <li key={budget.id}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{budget.category}</span>
                <span className="text-slate-500">
                  {formatCurrency(spent, currency)} / {formatCurrency(budget.limit, currency)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${barColor(ratio)}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
