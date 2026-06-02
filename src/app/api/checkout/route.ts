import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/stripe";

// POST /api/checkout  { planId: string }
// Returns a checkout URL. Uses real Stripe when configured, otherwise a mock
// success URL so the upgrade flow is clickable in development.
export async function POST(request: Request) {
  try {
    const { planId } = (await request.json()) as { planId?: string };
    const origin = request.headers.get("origin") ?? new URL(request.url).origin;
    const { url, mock } = await createCheckoutSession(planId ?? "pro", origin);
    return NextResponse.json({ url, mock });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
