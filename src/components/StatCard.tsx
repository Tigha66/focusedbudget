interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  accent?: "default" | "positive" | "warning";
}

const ACCENTS: Record<NonNullable<StatCardProps["accent"]>, string> = {
  default: "text-slate-900",
  positive: "text-brand-600",
  warning: "text-amber-600",
};

export function StatCard({ label, value, sublabel, accent = "default" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${ACCENTS[accent]}`}>{value}</p>
      {sublabel ? <p className="mt-1 text-xs text-slate-400">{sublabel}</p> : null}
    </div>
  );
}
