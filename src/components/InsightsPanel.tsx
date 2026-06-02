import type { Insight, InsightSeverity } from "@/lib/types";

const STYLES: Record<InsightSeverity, { dot: string; badge: string; label: string }> = {
  warning: { dot: "bg-amber-500", badge: "bg-amber-50 text-amber-700", label: "Watch" },
  positive: { dot: "bg-brand-500", badge: "bg-brand-50 text-brand-700", label: "Good" },
  info: { dot: "bg-sky-500", badge: "bg-sky-50 text-sky-700", label: "Info" },
};

export function InsightsPanel({ insights }: { insights: Insight[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold">AI Insights</h2>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
          {insights.length}
        </span>
      </div>

      {insights.length === 0 ? (
        <p className="text-sm text-slate-500">
          Nothing notable this month — your spending looks steady.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {insights.map((insight) => {
            const style = STYLES[insight.severity];
            return (
              <li
                key={insight.id}
                className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {insight.title}
                    </p>
                    {insight.metric ? (
                      <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${style.badge}`}>
                        {insight.metric}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-sm text-slate-500">{insight.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
