import { z } from 'zod'

const emptyToUndefined = z
  .string()
  .optional()
  .transform((v) => (v === '' ? undefined : v))

export const taskSchema = z.object({
  title: z.string().min(1, 'El título es requerido'),
  description: emptyToUndefined,
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  area: emptyToUndefined,
  due_date: emptyToUndefined,
})

export type TaskFormInput = z.infer<typeof taskSchema>

export type TaskFormState = {
  error?: string
  fieldErrors?: Partial<Record<'title' | 'description' | 'priority' | 'area' | 'due_date', string[]>>
  success?: boolean
}
