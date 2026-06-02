"use client";

import { useState } from "react";
import type { Account, Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/finance";

type Status = "idle" | "linking" | "linked" | "error";

interface LinkResponse {
  accounts: Account[];
  transactions: Transaction[];
  provider: string;
}

export function LinkAccountButton() {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<LinkResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleLink() {
    setStatus("linking");
    setError(null);
    try {
      const res = await fetch("/api/bank/link", { method: "POST" });
      if (!res.ok) throw new Error(`Link failed (${res.status})`);
      const data = (await res.json()) as LinkResponse;
      setResult(data);
      setStatus("linked");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }

  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Link a bank account</h2>
          <p className="text-sm text-slate-500">
            Uses the mock provider — no real credentials needed.
          </p>
        </div>
        <button
          onClick={handleLink}
          disabled={status === "linking"}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "linking" ? "Connecting…" : "Connect account"}
        </button>
      </div>

      {status === "error" ? (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      ) : null}

      {status === "linked" && result ? (
        <div className="mt-4 rounded-xl bg-brand-50 p-4">
          {result.accounts.map((acc) => (
            <div key={acc.id} className="flex items-center justify-between text-sm">
              <div>
                <p className="font-semibold text-brand-800">
                  {acc.institution} · {acc.name}
                </p>
                <p className="text-brand-700">•••• {acc.mask}</p>
              </div>
              <p className="font-semibold text-brand-800">
                {formatCurrency(acc.balance, acc.currency)}
              </p>
            </div>
          ))}
          <p className="mt-2 text-xs text-brand-700">
            Imported {result.transactions.length} recent transactions via the{" "}
            {result.provider} provider.
          </p>
        </div>
      ) : null}
    </div>
  );
}
