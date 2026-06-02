import Stripe from "stripe";

// -----------------------------------------------------------------------------
// Env-aware Stripe helper.
//
// When STRIPE_SECRET_KEY is set we use the real Stripe API. Otherwise
// `createCheckoutSession` returns a mock URL so the upgrade flow is fully
// clickable in development without any Stripe account.
// -----------------------------------------------------------------------------

export interface Plan {
  id: string;
  name: string;
  price: number; // monthly, in major units
  features: string[];
  priceId?: string; // Stripe Price ID (set via env for the paid plan)
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    features: ["1 linked account", "Manual budgets", "Basic insights"],
  },
  {
    id: "pro",
    name: "Pro",
    price: 6,
    priceId: process.env.STRIPE_PRICE_ID_PRO,
    features: [
      "Unlimited linked accounts",
      "AI insights & alerts",
      "Shared budgets for couples",
      "Export to CSV",
    ],
  },
];

const secretKey = process.env.STRIPE_SECRET_KEY;
export const isStripeConfigured = Boolean(secretKey);

let cached: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!isStripeConfigured) return null;
  if (!cached) {
    cached = new Stripe(secretKey as string, { apiVersion: "2024-06-20" });
  }
  return cached;
}

export interface CheckoutResult {
  url: string;
  mock: boolean;
}

export async function createCheckoutSession(
  planId: string,
  origin: string,
): Promise<CheckoutResult> {
  const plan = PLANS.find((p) => p.id === planId);
  if (!plan) throw new Error(`Unknown plan: ${planId}`);

  const stripe = getStripe();

  // Mock path: no Stripe key configured.
  if (!stripe || !plan.priceId) {
    return {
      url: `${origin}/?upgrade=mock-success&plan=${plan.id}`,
      mock: true,
    };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: plan.priceId, quantity: 1 }],
    success_url: `${origin}/?upgrade=success`,
    cancel_url: `${origin}/?upgrade=cancelled`,
  });

  return { url: session.url ?? `${origin}/?upgrade=error`, mock: false };
}
