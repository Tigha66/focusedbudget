import type { Budget, Insight, Transaction } from "@/lib/types";
import {
  budgetStatuses,
  currentMonthKey,
  expensesIn,
  formatCurrency,
  formatPercent,
  previousMonthKey,
  spendByCategory,
  sumAmount,
} from "@/lib/finance";

// -----------------------------------------------------------------------------
// Rules-based AI insights engine.
//
// Each rule is a small pure function that inspects the user's transactions and
// budgets and optionally returns an Insight. This keeps the engine transparent
// and testable. To upgrade to an LLM, feed the structured Insight[] (plus raw
// figures) into `summarizeInsights` below — the contract stays the same.
// -----------------------------------------------------------------------------

type Rule = (ctx: InsightContext) => Insight | Insight[] | null;

interface InsightContext {
  transactions: Transaction[];
  budgets: Budget[];
  currency: string;
  thisMonth: string;
  lastMonth: string;
}

// --- Individual rules --------------------------------------------------------

const overBudgetRule: Rule = ({ budgets, transactions, currency }) => {
  return budgetStatuses(budgets, transactions)
    .filter((s) => s.ratio >= 1)
    .map((s) => ({
      id: `over-budget-${s.budget.category}`,
      severity: "warning" as const,
      title: `Over budget on ${s.budget.category}`,
      detail: `You've spent ${formatCurrency(s.spent, currency)} of your ${formatCurrency(
        s.budget.limit,
        currency,
      )} ${s.budget.category} budget this month.`,
      metric: formatPercent(s.ratio),
    }));
};

const nearBudgetRule: Rule = ({ budgets, transactions, currency }) => {
  return budgetStatuses(budgets, transactions)
    .filter((s) => s.ratio >= 0.8 && s.ratio < 1)
    .map((s) => ({
      id: `near-budget-${s.budget.category}`,
      severity: "info" as const,
      title: `Approaching your ${s.budget.category} budget`,
      detail: `${formatPercent(s.ratio)} used — ${formatCurrency(
        s.remaining,
        currency,
      )} left for the rest of the month.`,
      metric: formatPercent(s.ratio),
    }));
};

const spendTrendRule: Rule = ({ transactions, thisMonth, lastMonth, currency }) => {
  const thisTotal = sumAmount(expensesIn(transactions, thisMonth));
  const lastTotal = sumAmount(expensesIn(transactions, lastMonth));
  if (lastTotal <= 0) return null;
  const change = (thisTotal - lastTotal) / lastTotal;
  if (Math.abs(change) < 0.05) return null;
  const up = change > 0;
  return {
    id: "spend-trend",
    severity: up ? "warning" : "positive",
    title: up ? "Spending is trending up" : "Spending is trending down",
    detail: `You've spent ${formatCurrency(thisTotal, currency)} so far this month vs ${formatCurrency(
      lastTotal,
      currency,
    )} last month.`,
    metric: `${up ? "+" : ""}${formatPercent(change)}`,
  };
};

const topCategoryRule: Rule = ({ transactions, thisMonth, currency }) => {
  const [top] = spendByCategory(transactions, thisMonth);
  if (!top) return null;
  return {
    id: "top-category",
    severity: "info",
    title: `${top.category} is your biggest expense`,
    detail: `${formatCurrency(top.amount, currency)} spent on ${top.category} this month.`,
    metric: formatCurrency(top.amount, currency),
  };
};

const subscriptionsRule: Rule = ({ transactions, thisMonth, currency }) => {
  const subs = expensesIn(transactions, thisMonth).filter((t) => t.recurring);
  if (subs.length === 0) return null;
  const total = sumAmount(subs);
  const names = [...new Set(subs.map((s) => s.merchant))];
  return {
    id: "subscriptions",
    severity: "info",
    title: `${names.length} recurring charges detected`,
    detail: `${formatCurrency(total, currency)}/mo across ${names.slice(0, 4).join(", ")}${
      names.length > 4 ? "…" : ""
    }. Cancel anything you no longer use.`,
    metric: formatCurrency(total, currency),
  };
};

const largeTransactionRule: Rule = ({ transactions, thisMonth, currency }) => {
  const expenses = expensesIn(transactions, thisMonth).filter((t) => !t.recurring);
  if (expenses.length === 0) return null;
  const largest = expenses.reduce((a, b) => (b.amount > a.amount ? b : a));
  const avg = sumAmount(expenses) / expenses.length;
  if (largest.amount < avg * 2.5) return null;
  return {
    id: "large-transaction",
    severity: "info",
    title: "Unusually large purchase",
    detail: `${largest.description} at ${largest.merchant} was ${formatCurrency(
      largest.amount,
      currency,
    )} — well above your typical spend.`,
    metric: formatCurrency(largest.amount, currency),
  };
};

const savingsRateRule: Rule = ({ transactions, thisMonth, currency }) => {
  const income = sumAmount(
    transactions.filter((t) => t.type === "income" && t.date.startsWith(thisMonth)),
  );
  if (income <= 0) return null;
  const expense = sumAmount(expensesIn(transactions, thisMonth));
  const rate = (income - expense) / income;
  const positive = rate >= 0.2;
  return {
    id: "savings-rate",
    severity: positive ? "positive" : "warning",
    title: positive ? "Healthy savings rate" : "Low savings rate",
    detail: positive
      ? `You're keeping ${formatPercent(rate)} of your income this month. Keep it up!`
      : `You're only saving ${formatPercent(rate)} of your income. Aim for 20%+.`,
    metric: formatPercent(rate),
  };
};

const RULES: Rule[] = [
  savingsRateRule,
  spendTrendRule,
  overBudgetRule,
  nearBudgetRule,
  subscriptionsRule,
  largeTransactionRule,
  topCategoryRule,
];

// --- Public API --------------------------------------------------------------

const SEVERITY_ORDER = { warning: 0, positive: 1, info: 2 } as const;

export function generateInsights(
  transactions: Transaction[],
  budgets: Budget[],
  currency = "USD",
): Insight[] {
  const ctx: InsightContext = {
    transactions,
    budgets,
    currency,
    thisMonth: currentMonthKey(),
    lastMonth: previousMonthKey(),
  };

  const insights: Insight[] = [];
  for (const rule of RULES) {
    const result = rule(ctx);
    if (!result) continue;
    if (Array.isArray(result)) insights.push(...result);
    else insights.push(result);
  }

  return insights.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
}

/**
 * LLM-ready hook. Today this just stitches the rule-based insights into a short
 * paragraph. Swap the body for a call to your LLM of choice (gated on
 * OPENAI_API_KEY) without changing any callers.
 */
export async function summarizeInsights(insights: Insight[]): Promise<string> {
  if (insights.length === 0) {
    return "Everything looks steady this month — no notable changes in your spending.";
  }
  const headline = insights[0];
  return `${headline.title}. ${headline.detail}`;
}
