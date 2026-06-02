import Link from "next/link";
import { getAccounts, getBudgets, getTransactions } from "@/lib/data/repository";
import { seedCurrency } from "@/lib/data/seed";
import { generateInsights } from "@/lib/insights/engine";
import {
  budgetStatuses,
  computeSummary,
  currentMonthKey,
  dailySpendTrend,
  formatCurrency,
  formatPercent,
  spendByCategory,
} from "@/lib/finance";
import { StatCard } from "@/components/StatCard";
import { InsightsPanel } from "@/components/InsightsPanel";
import { BudgetProgress } from "@/components/BudgetProgress";
import { TransactionList } from "@/components/TransactionList";
import { SpendingByCategoryChart } from "@/components/charts/SpendingByCategoryChart";
import { SpendingTrendChart } from "@/components/charts/SpendingTrendChart";

// Always render fresh (seed data is generated relative to "now").
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [accounts, transactions, budgets] = await Promise.all([
    getAccounts(),
    getTransactions(),
    getBudgets(),
  ]);

  const month = currentMonthKey();
  const summary = computeSummary(accounts, transactions, seedCurrency);
  const insights = generateInsights(transactions, budgets, seedCurrency);
  const categorySpend = spendByCategory(transactions, month);
  const trend = dailySpendTrend(transactions, month);
  const statuses = budgetStatuses(budgets, transactions, month);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Your money at a glance for {month}.
          </p>
        </div>
        <Link
          href="/accounts"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Link account
        </Link>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total balance"
          value={formatCurrency(summary.totalBalance, summary.currency)}
          sublabel="Across cash accounts"
        />
        <StatCard
          label="Income this month"
          value={formatCurrency(summary.monthIncome, summary.currency)}
          accent="positive"
        />
        <StatCard
          label="Spent this month"
          value={formatCurrency(summary.monthExpense, summary.currency)}
        />
        <StatCard
          label="Savings rate"
          value={formatPercent(summary.savingsRate)}
          accent={summary.savingsRate >= 0.2 ? "positive" : "warning"}
          sublabel="Target: 20%+"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SpendingTrendChart data={trend} currency={summary.currency} />
        </div>
        <InsightsPanel insights={insights} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SpendingByCategoryChart data={categorySpend} currency={summary.currency} />
        <BudgetProgress statuses={statuses} currency={summary.currency} />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent transactions</h2>
          <Link href="/transactions" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all →
          </Link>
        </div>
        <TransactionList transactions={transactions} limit={6} />
      </section>
    </div>
  );
}
