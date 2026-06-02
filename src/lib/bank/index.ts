import type { BankProvider } from "@/lib/bank/provider";
import { MockBankProvider } from "@/lib/bank/mockProvider";

// -----------------------------------------------------------------------------
// Provider factory.
//
// Selects the bank provider based on BANK_PROVIDER. Only the mock provider is
// implemented today; the Plaid/Teller branches are left as clearly-marked
// extension points so wiring them up is a localized change.
// -----------------------------------------------------------------------------

export function getBankProvider(): BankProvider {
  const provider = (process.env.BANK_PROVIDER ?? "mock").toLowerCase();

  switch (provider) {
    case "plaid":
      // TODO: return new PlaidBankProvider() once PLAID_CLIENT_ID / PLAID_SECRET
      // are wired up. Implement BankProvider against the Plaid Node SDK.
      console.warn("[bank] Plaid provider not implemented yet — using mock.");
      return new MockBankProvider();
    case "teller":
      // TODO: return new TellerBankProvider() once TELLER_APPLICATION_ID is set.
      console.warn("[bank] Teller provider not implemented yet — using mock.");
      return new MockBankProvider();
    case "mock":
    default:
      return new MockBankProvider();
  }
}
