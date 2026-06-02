import type { Account, Budget, Category, Transaction } from "@/lib/types";

// -----------------------------------------------------------------------------
// Deterministic-ish seed data generated relative to "today" so the dashboard
// charts always look populated for the current and previous month.
// -----------------------------------------------------------------------------

const CURRENCY = "USD";

function iso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns a date `monthsAgo` months back, on the given day-of-month. */
function dayInMonth(monthsAgo: number, day: number): Date {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
  return d;
}

export const seedAccounts: Account[] = [
  {
    id: "acc_checking",
    name: "Everyday Checking",
    institution: "Mock Bank",
    type: "depository",
    mask: "4821",
    balance: 4280.55,
    currency: CURRENCY,
    provider: "mock",
  },
  {
    id: "acc_savings",
    name: "Rainy Day Savings",
    institution: "Mock Bank",
    type: "depository",
    mask: "9930",
    balance: 9120.0,
    currency: CURRENCY,
    provider: "mock",
  },
  {
    id: "acc_credit",
    name: "Rewards Credit Card",
    institution: "Mock Card Co.",
    type: "credit",
    mask: "1107",
    balance: -612.34,
    currency: CURRENCY,
    provider: "mock",
  },
];

interface SeedTxn {
  monthsAgo: number;
  day: number;
  description: string;
  merchant: string;
  category: Category;
  type: "income" | "expense";
  amount: number;
  accountId?: string;
  recurring?: boolean;
}

// One full template of a "typical month". We generate this for the current and
// previous month, nudging a couple of amounts so trends are visible.
const monthlyTemplate: Omit<SeedTxn, "monthsAgo">[] = [
  { day: 1, description: "Monthly salary", merchant: "Acme Freelance LLC", category: "Income", type: "income", amount: 5200, accountId: "acc_checking" },
  { day: 2, description: "Apartment rent", merchant: "Sunrise Properties", category: "Rent", type: "expense", amount: 1650, recurring: true },
  { day: 3, description: "Streaming bundle", merchant: "StreamFlix", category: "Subscriptions", type: "expense", amount: 17.99, recurring: true },
  { day: 4, description: "Music subscription", merchant: "Tunify", category: "Subscriptions", type: "expense", amount: 10.99, recurring: true },
  { day: 5, description: "Weekly groceries", merchant: "GreenGrocer", category: "Groceries", type: "expense", amount: 96.42 },
  { day: 7, description: "Electric bill", merchant: "City Power", category: "Utilities", type: "expense", amount: 88.5, recurring: true },
  { day: 8, description: "Dinner out", merchant: "Noodle House", category: "Dining", type: "expense", amount: 43.2 },
  { day: 10, description: "Ride share", merchant: "ZipRide", category: "Transport", type: "expense", amount: 21.75 },
  { day: 12, description: "Weekly groceries", merchant: "GreenGrocer", category: "Groceries", type: "expense", amount: 112.08 },
  { day: 14, description: "Cinema tickets", merchant: "Starlight Cinema", category: "Entertainment", type: "expense", amount: 32.0 },
  { day: 15, description: "Gym membership", merchant: "FitClub", category: "Health", type: "expense", amount: 39.0, recurring: true },
  { day: 17, description: "New running shoes", merchant: "PaceSports", category: "Shopping", type: "expense", amount: 119.99 },
  { day: 19, description: "Weekly groceries", merchant: "GreenGrocer", category: "Groceries", type: "expense", amount: 101.3 },
  { day: 21, description: "Coffee & lunch", merchant: "Bean There", category: "Dining", type: "expense", amount: 28.6 },
  { day: 23, description: "Mobile phone plan", merchant: "Telco Mobile", category: "Utilities", type: "expense", amount: 45.0, recurring: true },
  { day: 25, description: "Ride share", merchant: "ZipRide", category: "Transport", type: "expense", amount: 18.4 },
  { day: 26, description: "Weekly groceries", merchant: "GreenGrocer", category: "Groceries", type: "expense", amount: 94.77 },
  { day: 28, description: "Dinner out", merchant: "Trattoria Bella", category: "Dining", type: "expense", amount: 61.5 },
];

function buildMonth(monthsAgo: number, spendMultiplier: number): Transaction[] {
  return monthlyTemplate.map((t, i) => {
    const amount =
      t.type === "expense"
        ? Math.round(t.amount * spendMultiplier * 100) / 100
        : t.amount;
    return {
      id: `txn_${monthsAgo}_${i}`,
      accountId: t.accountId ?? (t.type === "expense" ? "acc_credit" : "acc_checking"),
      date: iso(dayInMonth(monthsAgo, t.day)),
      description: t.description,
      merchant: t.merchant,
      category: t.category,
      type: t.type,
      amount,
      currency: CURRENCY,
      recurring: t.recurring,
    };
  });
}

// Current month spends ~12% more than last month -> visible upward trend.
export const seedTransactions: Transaction[] = [
  ...buildMonth(1, 1.0),
  ...buildMonth(0, 1.12),
].sort((a, b) => (a.date < b.date ? 1 : -1));

export const seedBudgets: Budget[] = [
  { id: "bud_rent", category: "Rent", limit: 1650 },
  { id: "bud_groceries", category: "Groceries", limit: 380 },
  { id: "bud_dining", category: "Dining", limit: 120 },
  { id: "bud_transport", category: "Transport", limit: 80 },
  { id: "bud_utilities", category: "Utilities", limit: 180 },
  { id: "bud_subscriptions", category: "Subscriptions", limit: 40 },
  { id: "bud_entertainment", category: "Entertainment", limit: 60 },
  { id: "bud_shopping", category: "Shopping", limit: 100 },
  { id: "bud_health", category: "Health", limit: 50 },
];

export const seedCurrency = CURRENCY;
