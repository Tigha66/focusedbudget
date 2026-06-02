import type {
  Account,
  Budget,
  Category,
  DashboardSummary,
  Transaction,
} from "@/lib/types";

// -----------------------------------------------------------------------------
// Pure finance helpers shared by the dashboard, charts and the insights engine.
// -----------------------------------------------------------------------------

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** "YYYY-MM" key for a transaction's date. */
export function monthKey(dateIso: string): string {
  return dateIso.slice(0, 7);
}

export function currentMonthKey(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function previousMonthKey(now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function expensesIn(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter((t) => t.type === "expense" && monthKey(t.date) === month);
}

export function incomeIn(transactions: Transaction[], month: string): Transaction[] {
  return transactions.filter((t) => t.type === "income" && monthKey(t.date) === month);
}

export function sumAmount(transactions: Transaction[]): number {
  return transactions.reduce((acc, t) => acc + t.amount, 0);
}

export interface CategorySpend {
  category: Category;
  amount: number;
}

export function spendByCategory(
  transactions: Transaction[],
  month: string,
): CategorySpend[] {
  const totals = new Map<Category, number>();
  for (const t of expensesIn(transactions, month)) {
    totals.set(t.category, (totals.get(t.category) ?? 0) + t.amount);
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }))
    .sort((a, b) => b.amount - a.amount);
}

export interface DailySpendPoint {
  date: string; // YYYY-MM-DD
  amount: number;
}

/** Cumulative spend per day within a month, suitable for an area/line chart. */
export function dailySpendTrend(
  transactions: Transaction[],
  month: string,
): DailySpendPoint[] {
  const byDay = new Map<string, number>();
  for (const t of expensesIn(transactions, month)) {
    byDay.set(t.date, (byDay.get(t.date) ?? 0) + t.amount);
  }
  const days = [...byDay.keys()].sort();
  let running = 0;
  return days.map((date) => {
    running += byDay.get(date) ?? 0;
    return { date, amount: Math.round(running * 100) / 100 };
  });
}

export function computeSummary(
  accounts: Account[],
  transactions: Transaction[],
  currency = "USD",
): DashboardSummary {
  const month = currentMonthKey();
  const monthIncome = sumAmount(incomeIn(transactions, month));
  const monthExpense = sumAmount(expensesIn(transactions, month));
  const totalBalance = accounts
    .filter((a) => a.type !== "credit")
    .reduce((acc, a) => acc + a.balance, 0);
  const savingsRate = monthIncome > 0 ? (monthIncome - monthExpense) / monthIncome : 0;
  return {
    totalBalance: Math.round(totalBalance * 100) / 100,
    monthIncome: Math.round(monthIncome * 100) / 100,
    monthExpense: Math.round(monthExpense * 100) / 100,
    savingsRate,
    currency,
  };
}

export interface BudgetStatus {
  budget: Budget;
  spent: number;
  ratio: number; // spent / limit
  remaining: number;
}

export function budgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  month = currentMonthKey(),
): BudgetStatus[] {
  const spend = spendByCategory(transactions, month);
  const spendMap = new Map(spend.map((s) => [s.category, s.amount]));
  return budgets
    .map((budget) => {
      const spent = spendMap.get(budget.category) ?? 0;
      return {
        budget,
        spent: Math.round(spent * 100) / 100,
        ratio: budget.limit > 0 ? spent / budget.limit : 0,
        remaining: Math.round((budget.limit - spent) * 100) / 100,
      };
    })
    .sort((a, b) => b.ratio - a.ratio);
}
