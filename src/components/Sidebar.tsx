"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/transactions", label: "Transactions", icon: "🧾" },
  { href: "/accounts", label: "Accounts", icon: "🏦" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [upgrading, setUpgrading] = useState(false);

  async function handleUpgrade() {
    setUpgrading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: "pro" }),
      });
      const data = (await res.json()) as { url?: string };
      if (data.url) window.location.href = data.url;
    } finally {
      setUpgrading(false);
    }
  }

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 sm:flex">
      <Link href="/" className="mb-8 flex items-center gap-2 px-2">
        <span className="text-2xl">💸</span>
        <span className="text-lg font-bold tracking-tight">FocusedBudget</span>
      </Link>

      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition",
                active
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              ].join(" ")}
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl bg-brand-50 p-4 text-sm">
        <p className="font-semibold text-brand-800">FocusedBudget Pro</p>
        <p className="mt-1 text-brand-700">
          Unlimited accounts, shared budgets & AI alerts.
        </p>
        <button
          onClick={handleUpgrade}
          disabled={upgrading}
          className="mt-3 inline-block rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {upgrading ? "Starting…" : "Upgrade"}
        </button>
      </div>
    </aside>
  );
}
