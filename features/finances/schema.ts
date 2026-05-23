import { z } from 'zod'

const emptyToUndefined = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))

export const transactionSchema = z.object({
  amount: z.coerce.number().positive('El monto debe ser mayor a 0'),
  type: z.enum(['income', 'expense', 'investment']),
  category: z.string().min(1, 'La categoría es requerida'),
  date: z.string().min(1, 'La fecha es requerida'),
  description: emptyToUndefined,
})

export type TransactionFormInput = z.infer<typeof transactionSchema>

export type TransactionFormState = {
  error?: string
  fieldErrors?: Partial<Record<'amount' | 'type' | 'category' | 'date' | 'description', string[]>>
  success?: boolean
}

export const savingsGoalSchema = z.object({
  name: z.string().min(1, 'El nombre es requerido'),
  target_amount: z.coerce.number().positive('El monto objetivo debe ser mayor a 0'),
  current_amount: z.coerce.number().min(0, 'El monto no puede ser negativo'),
  target_date: emptyToUndefined,
})

export type SavingsGoalFormInput = z.infer<typeof savingsGoalSchema>

export type SavingsGoalFormState = {
  error?: string
  fieldErrors?: Partial<Record<'name' | 'target_amount' | 'current_amount' | 'target_date', string[]>>
  success?: boolean
}

export const addToGoalSchema = z.object({
  id: z.string().min(1),
  amount: z.coerce.number().positive('El monto debe ser mayor a 0'),
})

export type AddToGoalFormState = {
  error?: string
  success?: boolean
}
