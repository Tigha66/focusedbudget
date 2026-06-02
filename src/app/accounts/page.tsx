import { getAccounts } from "@/lib/data/repository";
import { formatCurrency } from "@/lib/finance";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { LinkAccountButton } from "@/components/LinkAccountButton";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const accounts = await getAccounts();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
        <p className="text-sm text-slate-500">
          {isSupabaseConfigured
            ? "Connected to Supabase."
            : "Running on in-memory mock data — set Supabase env vars to persist."}
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-800">{acc.name}</p>
                <p className="text-sm text-slate-500">
                  {acc.institution} · •••• {acc.mask}
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-600">
                {acc.type}
              </span>
            </div>
            <p
              className={`mt-4 text-xl font-bold ${
                acc.balance < 0 ? "text-amber-600" : "text-slate-900"
              }`}
            >
              {formatCurrency(acc.balance, acc.currency)}
            </p>
          </div>
        ))}
      </section>

      <LinkAccountButton />
    </div>
  );
}
