'use client'

import { useActionState, useEffect, useState } from 'react'
import type { Transaction, TransactionType } from '../types'
import { CATEGORIES_BY_TYPE } from '../types'
import { createTransaction, updateTransaction } from '../actions'
import type { TransactionFormState } from '../schema'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const TYPE_LABELS: Record<TransactionType, string> = {
  income: 'Ingreso',
  expense: 'Gasto',
  investment: 'Inversión',
}

const initialState: TransactionFormState = {}

function TransactionFormFields({
  transaction,
  defaultType,
  onCancel,
}: {
  transaction?: Transaction
  defaultType?: TransactionType
  onCancel: () => void
}) {
  const isEdit = !!transaction
  const action = isEdit ? updateTransaction : createTransaction
  const [state, formAction, pending] = useActionState(action, initialState)
  const [formKey, setFormKey] = useState(0)
  const [selectedType, setSelectedType] = useState<TransactionType>(
    transaction?.type ?? defaultType ?? 'expense'
  )

  useEffect(() => {
    if (state.success) {
      setFormKey((k) => k + 1)
      onCancel()
    }
    // onCancel es estable en el padre; sólo nos importa state.success
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success])

  const categories = CATEGORIES_BY_TYPE[selectedType]

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      {isEdit && <input type="hidden" name="id" value={transaction.id} />}

      {state.error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="amount">Monto (CLP) *</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min="1"
          step="1"
          placeholder="Ej: 50000"
          defaultValue={transaction?.amount ?? ''}
          required
          aria-invalid={!!state.fieldErrors?.amount}
        />
        {state.fieldErrors?.amount && (
          <p className="text-xs text-destructive">{state.fieldErrors.amount[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Tipo *</Label>
        <Select
          name="type"
          value={selectedType}
          onValueChange={(v) => {
            setSelectedType(v as TransactionType)
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(TYPE_LABELS) as TransactionType[]).map((t) => (
              <SelectItem key={t} value={t}>
                {TYPE_LABELS[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Categoría *</Label>
        <Select
          name="category"
          defaultValue={
            transaction && transaction.type === selectedType
              ? transaction.category
              : undefined
          }
          key={selectedType}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.fieldErrors?.category && (
          <p className="text-xs text-destructive">
            {state.fieldErrors.category[0]}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="date">Fecha *</Label>
        <Input
          id="date"
          name="date"
          type="date"
          defaultValue={transaction?.date ?? new Date().toISOString().split('T')[0]}
          required
          aria-invalid={!!state.fieldErrors?.date}
        />
        {state.fieldErrors?.date && (
          <p className="text-xs text-destructive">{state.fieldErrors.date[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="description">Descripción</Label>
        <Textarea
          id="description"
          name="description"
          placeholder="Descripción opcional…"
          rows={2}
          defaultValue={transaction?.description ?? ''}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Registrar'}
        </Button>
      </div>
    </form>
  )
}

export function TransactionForm({
  open,
  onOpenChange,
  transaction,
  defaultType,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction?: Transaction
  defaultType?: TransactionType
}) {
  const isEdit = !!transaction
  const title = isEdit
    ? 'Editar transacción'
    : defaultType === 'income'
      ? 'Nuevo ingreso'
      : defaultType === 'investment'
        ? 'Nueva inversión'
        : 'Nuevo gasto'

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex flex-col gap-0 overflow-y-auto p-0"
      >
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {open && (
            <TransactionFormFields
              key={transaction?.id ?? `new-${defaultType}-${open}`}
              transaction={transaction}
              defaultType={defaultType}
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
