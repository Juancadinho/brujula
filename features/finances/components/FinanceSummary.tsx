'use client'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { TrendingUp, TrendingDown, Wallet, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MonthlyBalance, CategoryStat, MonthlyEvolutionPoint } from '../queries'
import { formatCLP } from '../types'

const PIE_COLORS = [
  '#6366f1',
  '#f43f5e',
  '#f59e0b',
  '#10b981',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#84cc16',
]

function clpFormatter(value: number) {
  return formatCLP(value)
}

export function FinanceSummary({
  balance,
  expensesByCategory,
  monthlyEvolution,
}: {
  balance: MonthlyBalance
  expensesByCategory: CategoryStat[]
  monthlyEvolution: MonthlyEvolutionPoint[]
}) {
  const netPositive = balance.net >= 0

  return (
    <div className="flex flex-col gap-6">
      {/* Cards resumen */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ingresos del mes
            </CardTitle>
            <TrendingUp className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
              {formatCLP(balance.income)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Gastos del mes
            </CardTitle>
            <TrendingDown className="size-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold text-red-600 dark:text-red-400">
              {formatCLP(balance.expenses)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Invertido del mes
            </CardTitle>
            <Wallet className="size-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold text-violet-600 dark:text-violet-400">
              {formatCLP(balance.investments)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Saldo neto
            </CardTitle>
            <ArrowUpDown className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p
              className={cn(
                'text-xl font-semibold',
                netPositive
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              )}
            >
              {formatCLP(balance.net)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Torta: gastos por categoría */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Gastos por categoría (mes actual)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {expensesByCategory.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                Sin gastos registrados este mes
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    dataKey="total"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={false}
                  >
                    {expensesByCategory.map((_, i) => (
                      <Cell
                        key={i}
                        fill={PIE_COLORS[i % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [clpFormatter(Number(value)), 'Total']}
                  />
                  <Legend
                    formatter={(value) =>
                      value.length > 22 ? value.slice(0, 22) + '…' : value
                    }
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Barras: evolución mensual */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              Ingresos vs Gastos (últimos 6 meses)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyEvolution} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={55}
                />
                <Tooltip
                  formatter={(value, name) => [
                    clpFormatter(Number(value)),
                    name === 'income' ? 'Ingresos' : 'Gastos',
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === 'income' ? 'Ingresos' : 'Gastos'
                  }
                />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
