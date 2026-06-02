import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { seedAccounts, seedBudgets, seedTransactions } from "@/lib/data/seed";
import type { Account, Budget, Transaction } from "@/lib/types";

// -----------------------------------------------------------------------------
// Data repository.
//
// A single async surface for reading domain data. When Supabase is configured
// it queries the real tables; otherwise it serves the in-memory seed. UI and
// business logic never need to know which backing store is in use.
//
// Expected Supabase tables: `accounts`, `transactions`, `budgets`.
// -----------------------------------------------------------------------------

export async function getAccounts(): Promise<Account[]> {
  if (isSupabaseConfigured) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase!.from("accounts").select("*");
    if (error) throw error;
    if (data) return data as unknown as Account[];
  }
  return seedAccounts;
}

export async function getTransactions(): Promise<Transaction[]> {
  if (isSupabaseConfigured) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase!
      .from("transactions")
      .select("*")
      .order("date", { ascending: false });
    if (error) throw error;
    if (data) return data as unknown as Transaction[];
  }
  return seedTransactions;
}

export async function getBudgets(): Promise<Budget[]> {
  if (isSupabaseConfigured) {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase!.from("budgets").select("*");
    if (error) throw error;
    if (data) return data as unknown as Budget[];
  }
  return seedBudgets;
}
