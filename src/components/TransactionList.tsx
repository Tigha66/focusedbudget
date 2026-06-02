import type { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/finance";

function CategoryBadge({ label }: { label: string }) {
  return (
    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
      {label}
    </span>
  );
}

export function TransactionList({
  transactions,
  limit,
}: {
  transactions: Transaction[];
  limit?: number;
}) {
  const rows = limit ? transactions.slice(0, limit) : transactions;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Description</th>
            <th className="hidden px-4 py-3 font-medium sm:table-cell">Category</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50/60">
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">{t.date}</td>
              <td className="px-4 py-3">
                <div className="font-medium text-slate-800">{t.description}</div>
                <div className="text-xs text-slate-400">{t.merchant}</div>
              </td>
              <td className="hidden px-4 py-3 sm:table-cell">
                <CategoryBadge label={t.category} />
              </td>
              <td
                className={`whitespace-nowrap px-4 py-3 text-right font-semibold ${
                  t.type === "income" ? "text-brand-600" : "text-slate-800"
                }`}
              >
                {t.type === "income" ? "+" : "-"}
                {formatCurrency(t.amount, t.currency)}
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                No transactions yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
