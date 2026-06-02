import { NextResponse } from "next/server";
import { getBankProvider } from "@/lib/bank";

// POST /api/bank/link
// Runs the full (mock) link handshake and returns the linked accounts and
// imported transactions. In a real app you'd persist these to Supabase here.
export async function POST() {
  try {
    const provider = getBankProvider();
    const session = await provider.createLinkSession();
    const { accounts, transactions } = await provider.exchangePublicToken(
      session.publicToken,
    );

    return NextResponse.json({
      provider: provider.name,
      accounts,
      transactions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Link failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
