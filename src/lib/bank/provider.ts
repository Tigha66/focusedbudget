import type { Account, Transaction } from "@/lib/types";

// -----------------------------------------------------------------------------
// Bank-linking provider abstraction.
//
// This interface is intentionally shaped after the common ground between Plaid
// and Teller (link token -> public token -> exchange). Implement it once per
// provider and the rest of the app stays provider-agnostic.
// -----------------------------------------------------------------------------

export interface LinkSession {
  /** Token the client widget uses to start the link flow. */
  linkToken: string;
  /** For mock/dev: a fake "public token" the client can immediately exchange. */
  publicToken: string;
  provider: "mock" | "plaid" | "teller";
}

export interface LinkResult {
  accounts: Account[];
  transactions: Transaction[];
}

export interface BankProvider {
  readonly name: "mock" | "plaid" | "teller";

  /** Step 1: create a link session for the client widget. */
  createLinkSession(): Promise<LinkSession>;

  /** Step 2: exchange the public token for linked accounts + transactions. */
  exchangePublicToken(publicToken: string): Promise<LinkResult>;
}
