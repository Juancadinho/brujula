'use client'

import { useMemo, useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Pencil,
  Trash2,
  Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Transaction, TransactionType } from '../types'
import { formatCLP } from '../types'
import { deleteTransaction } from '../actions'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function generateMonthOptions() {
  const options: { value: string; label: string }[] = []
  const now = new Date()
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })
    options.push({ value, label: label.charAt(0).toUpperCase() + label.slice(1) })
  }
  return options
}

const TYPE_CONFIG: Record<
  TransactionType,
  { icon: React.ElementType; colorClass: string; label: string }
> = {
  income: {
    icon: TrendingUp,
    colorClass: 'text-emerald-500',
    label: 'Ingreso',
  },
  expense: {
    icon: TrendingDown,
    colorClass: 'text-red-500',
    label: 'Gasto',
  },
  investment: {
    icon: Wallet,
    colorClass: 'text-violet-500',
    label: 'Inversión',
  },
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function TransactionList({
  transactions,
  type,
  onEdit,
}: {
  transactions: Transaction[]
  type?: TransactionType
  onEdit: (t: Transaction) => void
}) {
  const monthOptions = useMemo(() => generateMonthOptions(), [])
  const [selectedMonth, setSelectedMonth] = useState(monthOptions[0].value)

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (type && t.type !== type) return false
      return t.date.startsWith(selectedMonth)
    })
  }, [transactions, type, selectedMonth])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Select value={selectedMonth} onValueChange={(v) => { if (v) setSelectedMonth(v) }}>
          <SelectTrigger className="w-52">
            <Calendar className="size-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {monthOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="text-xs text-muted-foreground">
          {filtered.length}{' '}
          {filtered.length === 1 ? 'transacción' : 'transacciones'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-16 text-center">
          <p className="text-sm text-muted-foreground">
            Sin transacciones este mes.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtered.map((t) => {
            const config = TYPE_CONFIG[t.type]
            const Icon = config.icon
            return (
              <li
                key={t.id}
                className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 transition-colors"
              >
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full bg-muted',
                    config.colorClass
                  )}
                >
                  <Icon className="size-4" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-medium">
                    {t.category}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar className="size-3" />
                    {formatDate(t.date)}
                    {t.description && (
                      <>
                        <span>·</span>
                        <span className="truncate">{t.description}</span>
                      </>
                    )}
                  </span>
                </div>

                <span
                  className={cn('shrink-0 text-sm font-semibold tabular-nums', config.colorClass)}
                >
                  {formatCLP(t.amount)}
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label="Editar"
                    onClick={() => onEdit(t)}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <form action={deleteTransaction.bind(null, t.id)}>
                    <button
                      type="submit"
                      aria-label="Eliminar"
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </form>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
