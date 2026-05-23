'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import type { Transaction } from '../types'
import type { MonthlyBalance, CategoryStat, MonthlyEvolutionPoint } from '../queries'
import type { SavingsGoal } from '../types'
import { FinanceSummary } from './FinanceSummary'
import { TransactionList } from './TransactionList'
import { TransactionForm } from './TransactionForm'
import { SavingsGoals } from './SavingsGoals'
import { Button } from '@/components/ui/button'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'

type FormConfig = {
  open: boolean
  transaction?: Transaction
  defaultType?: 'income' | 'expense' | 'investment'
}

const CLOSED: FormConfig = { open: false }

export function FinancesClient({
  transactions,
  balance,
  expensesByCategory,
  monthlyEvolution,
  savingsGoals,
}: {
  transactions: Transaction[]
  balance: MonthlyBalance
  expensesByCategory: CategoryStat[]
  monthlyEvolution: MonthlyEvolutionPoint[]
  savingsGoals: SavingsGoal[]
}) {
  const [form, setForm] = useState<FormConfig>(CLOSED)

  function openCreate(type: 'income' | 'expense' | 'investment') {
    setForm({ open: true, defaultType: type })
  }

  function openEdit(transaction: Transaction) {
    setForm({ open: true, transaction })
  }

  function closeForm() {
    setForm(CLOSED)
  }

  return (
    <div className="flex flex-col gap-6">
      <Tabs defaultValue="resumen">
        <TabsList>
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
          <TabsTrigger value="ahorro">Ahorro e Inversión</TabsTrigger>
        </TabsList>

        {/* ── Resumen ───────────────────────────────────────────────────────── */}
        <TabsContent value="resumen">
          <FinanceSummary
            balance={balance}
            expensesByCategory={expensesByCategory}
            monthlyEvolution={monthlyEvolution}
          />
        </TabsContent>

        {/* ── Ingresos ──────────────────────────────────────────────────────── */}
        <TabsContent value="ingresos">
          <div className="flex flex-col gap-4">
            <div className="flex justify-end">
              <Button onClick={() => openCreate('income')}>
                <Plus className="size-4" />
                Nuevo ingreso
              </Button>
            </div>
            <TransactionList
              transactions={transactions}
              type="income"
              onEdit={openEdit}
            />
          </div>
        </TabsContent>

        {/* ── Gastos ────────────────────────────────────────────────────────── */}
        <TabsContent value="gastos">
          <div className="flex flex-col gap-4">
            <div className="flex justify-end">
              <Button onClick={() => openCreate('expense')}>
                <Plus className="size-4" />
                Nuevo gasto
              </Button>
            </div>
            <TransactionList
              transactions={transactions}
              type="expense"
              onEdit={openEdit}
            />
          </div>
        </TabsContent>

        {/* ── Ahorro e Inversión ────────────────────────────────────────────── */}
        <TabsContent value="ahorro">
          <div className="flex flex-col gap-8">
            <SavingsGoals goals={savingsGoals} />

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Inversiones</h2>
                <Button onClick={() => openCreate('investment')}>
                  <Plus className="size-4" />
                  Nueva inversión
                </Button>
              </div>
              <TransactionList
                transactions={transactions}
                type="investment"
                onEdit={openEdit}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Sheet global de transacción (crear / editar) */}
      <TransactionForm
        open={form.open}
        onOpenChange={(v) => { if (!v) closeForm() }}
        transaction={form.transaction}
        defaultType={form.defaultType}
      />
    </div>
  )
}
