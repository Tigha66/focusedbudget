import { NextResponse } from "next/server";
import { getBudgets, getTransactions } from "@/lib/data/repository";
import { generateInsights } from "@/lib/insights/engine";
import { seedCurrency } from "@/lib/data/seed";

// GET /api/insights
// Returns the rules-based insights for the current data set.
export async function GET() {
  try {
    const [transactions, budgets] = await Promise.all([
      getTransactions(),
      getBudgets(),
    ]);
    const insights = generateInsights(transactions, budgets, seedCurrency);
    return NextResponse.json({ insights });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to build insights";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
