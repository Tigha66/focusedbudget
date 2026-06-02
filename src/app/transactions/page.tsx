import { getTransactions } from "@/lib/data/repository";
import { TransactionList } from "@/components/TransactionList";

export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const transactions = await getTransactions();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        <p className="text-sm text-slate-500">
          {transactions.length} transactions across your linked accounts.
        </p>
      </header>

      <TransactionList transactions={transactions} />
    </div>
  );
}
