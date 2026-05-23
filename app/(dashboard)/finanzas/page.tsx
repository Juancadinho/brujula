import {
  getTransactions,
  getMonthlyBalance,
  getExpensesByCategory,
  getMonthlyEvolution,
  getSavingsGoals,
} from '@/features/finances/queries'
import { FinancesClient } from '@/features/finances/components/FinancesClient'

export default async function FinanzasPage() {
  const [transactions, balance, expensesByCategory, monthlyEvolution, savingsGoals] =
    await Promise.all([
      getTransactions(),
      getMonthlyBalance(),
      getExpensesByCategory(),
      getMonthlyEvolution(),
      getSavingsGoals(),
    ])

  const now = new Date()
  const monthName = now.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Finanzas</h1>
        <p className="mt-1 text-sm text-muted-foreground capitalize">{monthName}</p>
      </div>

      <FinancesClient
        transactions={transactions}
        balance={balance}
        expensesByCategory={expensesByCategory}
        monthlyEvolution={monthlyEvolution}
        savingsGoals={savingsGoals}
      />
    </div>
  )
}
