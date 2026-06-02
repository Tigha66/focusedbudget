# FocusedBudget 💸

AI-powered budgeting for freelancers, students, and couples.

This repository is a **runnable skeleton**: it boots with zero configuration using
in-memory mock data, and progressively turns on real integrations as you add
environment variables.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Database/Auth**: Supabase (mock fallback when unconfigured)
- **Payments**: Stripe (mock checkout when unconfigured)
- **Charts**: Recharts
- **Bank Linking**: Mock provider (Plaid/Teller-ready abstraction)
- **AI Insights**: Rules-based engine (LLM-ready)

---

## Quick Start

```bash
npm install
cp .env.example .env.local   # optional — everything works without it
npm run dev
```

Then open http://localhost:3000.

> No accounts or keys required. With an empty `.env.local`, the app serves
> generated seed data and mock services so every screen and flow is clickable.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx                 # Shell + sidebar
│   ├── page.tsx                   # Dashboard (stats, charts, insights, budgets)
│   ├── transactions/page.tsx      # Full transaction table
│   ├── accounts/page.tsx          # Linked accounts + bank-link flow
│   └── api/
│       ├── insights/route.ts      # GET rules-based insights
│       └── bank/link/route.ts     # POST mock bank-link handshake
├── components/                    # Sidebar, StatCard, charts, lists, panels
└── lib/
    ├── types.ts                   # Domain models
    ├── finance.ts                 # Pure calculation helpers
    ├── data/                      # seed.ts + repository.ts (Supabase|seed)
    ├── supabase/client.ts         # Env-aware client
    ├── stripe/index.ts            # Plans + env-aware checkout
    ├── bank/                      # BankProvider interface + mock impl + factory
    └── insights/engine.ts         # Rules-based insights (+ LLM hook)
```

---

## How the integrations swap in

Everything is designed so the mock and the real implementation share one
interface — no UI changes required when you flip the switch.

| Integration | Mock (default)             | Enable real service                                  |
| ----------- | -------------------------- | ---------------------------------------------------- |
| Supabase    | in-memory seed data        | set `NEXT_PUBLIC_SUPABASE_URL` + `..._ANON_KEY`      |
| Stripe      | fake checkout success URL  | set `STRIPE_SECRET_KEY` + `STRIPE_PRICE_ID_PRO`      |
| Bank        | `MockBankProvider`         | set `BANK_PROVIDER=plaid` and implement the provider |
| AI insights | rules engine               | implement `summarizeInsights()` behind `OPENAI_API_KEY` |

### Bank provider

`src/lib/bank/provider.ts` defines a `BankProvider` interface modeled on the
common Plaid/Teller link handshake (`createLinkSession` → `exchangePublicToken`).
`getBankProvider()` selects the implementation from `BANK_PROVIDER`; the Plaid
and Teller branches are stubbed and clearly marked as extension points.

### AI insights engine

`src/lib/insights/engine.ts` runs a set of small, pure rules (budget overruns,
month-over-month trend, recurring charges, savings rate, large purchases, top
category) and returns a typed `Insight[]`. To upgrade to an LLM, implement the
`summarizeInsights()` hook — the structured insights make a clean prompt input.

---

## Optional: Supabase schema

If you wire up Supabase, the repository expects three tables — `accounts`,
`transactions`, and `budgets` — matching the shapes in `src/lib/types.ts`.

## Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the dev server         |
| `npm run build` | Production build             |
| `npm run start` | Run the production build     |
| `npm run lint`  | Lint with `eslint-config-next` |
