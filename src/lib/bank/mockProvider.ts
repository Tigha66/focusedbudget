import type { Account, Category, Transaction } from "@/lib/types";
import type { BankProvider, LinkResult, LinkSession } from "@/lib/bank/provider";

// -----------------------------------------------------------------------------
// Mock bank provider.
//
// Simulates the Plaid/Teller link handshake and returns a freshly "linked"
// account with a few generated transactions, so the linking UX is fully
// clickable without any third-party credentials.
// -----------------------------------------------------------------------------

const INSTITUTIONS = [
  "Mock Bank",
  "Pioneer Credit Union",
  "Northwind Savings",
  "Summit Financial",
];

function rid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function recentDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

const SAMPLE_EXPENSES: Array<{ merchant: string; category: Category; amount: number }> = [
  { merchant: "GreenGrocer", category: "Groceries", amount: 88.21 },
  { merchant: "ZipRide", category: "Transport", amount: 16.4 },
  { merchant: "Bean There", category: "Dining", amount: 12.75 },
  { merchant: "StreamFlix", category: "Subscriptions", amount: 17.99 },
  { merchant: "City Power", category: "Utilities", amount: 74.3 },
];

export class MockBankProvider implements BankProvider {
  readonly name = "mock" as const;

  async createLinkSession(): Promise<LinkSession> {
    // Simulate a little network latency.
    await delay(250);
    return {
      linkToken: rid("link-mock"),
      publicToken: rid("public-mock"),
      provider: "mock",
    };
  }

  async exchangePublicToken(publicToken: string): Promise<LinkResult> {
    await delay(400);
    if (!publicToken) {
      throw new Error("Missing public token");
    }

    const institution = INSTITUTIONS[Math.floor(Math.random() * INSTITUTIONS.length)];
    const accountId = rid("acc");
    const account: Account = {
      id: accountId,
      name: "Linked Checking",
      institution,
      type: "depository",
      mask: String(Math.floor(1000 + Math.random() * 8999)),
      balance: Math.round((1500 + Math.random() * 4000) * 100) / 100,
      currency: "USD",
      provider: "mock",
    };

    const transactions: Transaction[] = SAMPLE_EXPENSES.map((e, i) => ({
      id: rid("txn"),
      accountId,
      date: recentDate(i * 2 + 1),
      description: e.merchant,
      merchant: e.merchant,
      category: e.category,
      type: "expense",
      amount: e.amount,
      currency: "USD",
      recurring: e.category === "Subscriptions" || e.category === "Utilities",
    }));

    return { accounts: [account], transactions };
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
