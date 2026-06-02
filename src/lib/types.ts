// -----------------------------------------------------------------------------
// Core domain types for FocusedBudget.
// These mirror the shape of the (mock) Supabase tables so swapping the mock data
// layer for a real database requires no changes to UI or business logic.
// -----------------------------------------------------------------------------

export type TransactionType = "income" | "expense";

export type Category =
  | "Income"
  | "Rent"
  | "Groceries"
  | "Dining"
  | "Transport"
  | "Utilities"
  | "Subscriptions"
  | "Entertainment"
  | "Shopping"
  | "Health"
  | "Other";

export interface Account {
  id: string;
  /** Display name, e.g. "Everyday Checking". */
  name: string;
  /** Issuing institution, e.g. "Mock Bank". */
  institution: string;
  /** "depository" | "credit" | "investment" — kept loose for provider parity. */
  type: string;
  /** Last 4 digits of the account/card number. */
  mask: string;
  /** Current balance in major currency units (e.g. dollars). */
  balance: number;
  currency: string;
  /** Which provider linked this account. */
  provider: "mock" | "plaid" | "teller";
}

export interface Transaction {
  id: string;
  accountId: string;
  /** ISO date string (YYYY-MM-DD). */
  date: string;
  description: string;
  merchant: string;
  category: Category;
  type: TransactionType;
  /** Always a positive number. Use `type` to determine direction. */
  amount: number;
  currency: string;
  /** True when this transaction looks like a recurring charge. */
  recurring?: boolean;
}

export interface Budget {
  id: string;
  category: Category;
  /** Monthly limit in major currency units. */
  limit: number;
}

export type InsightSeverity = "positive" | "info" | "warning";

export interface Insight {
  id: string;
  severity: InsightSeverity;
  title: string;
  detail: string;
  /** Optional headline figure rendered alongside the insight. */
  metric?: string;
}

export interface DashboardSummary {
  totalBalance: number;
  monthIncome: number;
  monthExpense: number;
  savingsRate: number; // 0..1
  currency: string;
}
