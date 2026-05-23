import { createClient } from '@/lib/supabase/server'
import type { Transaction, SavingsGoal } from './types'

export async function getTransactions(): Promise<Transaction[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })

  if (error) {
    console.error('[getTransactions]', error)
    return []
  }

  return (data ?? []) as Transaction[]
}

export type MonthlyBalance = {
  income: number
  expenses: number
  investments: number
  net: number
}

export async function getMonthlyBalance(): Promise<MonthlyBalance> {
  const supabase = await createClient()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split('T')[0]
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split('T')[0]

  const { data, error } = await supabase
    .from('transactions')
    .select('amount, type')
    .gte('date', startOfMonth)
    .lte('date', endOfMonth)

  if (error) {
    console.error('[getMonthlyBalance]', error)
    return { income: 0, expenses: 0, investments: 0, net: 0 }
  }

  const rows = data ?? []
  const income = rows
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)
  const expenses = rows
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)
  const investments = rows
    .filter((t) => t.type === 'investment')
    .reduce((sum, t) => sum + t.amount, 0)

  return { income, expenses, investments, net: income - expenses - investments }
}

export type CategoryStat = { category: string; total: number }

export async function getExpensesByCategory(): Promise<CategoryStat[]> {
  const supabase = await createClient()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split('T')[0]
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split('T')[0]

  const { data, error } = await supabase
    .from('transactions')
    .select('category, amount')
    .eq('type', 'expense')
    .gte('date', startOfMonth)
    .lte('date', endOfMonth)

  if (error) {
    console.error('[getExpensesByCategory]', error)
    return []
  }

  const grouped: Record<string, number> = {}
  for (const row of data ?? []) {
    grouped[row.category] = (grouped[row.category] ?? 0) + row.amount
  }

  return Object.entries(grouped)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total)
}

export type MonthlyEvolutionPoint = {
  month: string
  income: number
  expenses: number
}

export async function getMonthlyEvolution(): Promise<MonthlyEvolutionPoint[]> {
  const supabase = await createClient()
  const now = new Date()
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)
  const startDate = sixMonthsAgo.toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('transactions')
    .select('amount, type, date')
    .in('type', ['income', 'expense'])
    .gte('date', startDate)

  if (error) {
    console.error('[getMonthlyEvolution]', error)
    return []
  }

  const grouped: Record<string, { income: number; expenses: number }> = {}

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    grouped[key] = { income: 0, expenses: 0 }
  }

  for (const row of data ?? []) {
    const key = row.date.slice(0, 7)
    if (!grouped[key]) continue
    if (row.type === 'income') grouped[key].income += row.amount
    else grouped[key].expenses += row.amount
  }

  return Object.entries(grouped).map(([month, stats]) => ({
    month: new Date(month + '-15').toLocaleDateString('es-CL', {
      month: 'short',
      year: '2-digit',
    }),
    income: stats.income,
    expenses: stats.expenses,
  }))
}

export async function getSavingsGoals(): Promise<SavingsGoal[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('savings_goals')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getSavingsGoals]', error)
    return []
  }

  return (data ?? []) as SavingsGoal[]
}
