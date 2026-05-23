export type TransactionType = 'income' | 'expense' | 'investment'

export type Transaction = {
  id: string
  user_id: string
  amount: number
  type: TransactionType
  category: string
  date: string
  description: string | null
  created_at: string
}

export type SavingsGoal = {
  id: string
  user_id: string
  name: string
  target_amount: number
  current_amount: number
  target_date: string | null
  created_at: string
}

export const INCOME_CATEGORIES = [
  'Uber',
  'Recepción',
  'Fletes',
  'Freelance/Proyectos',
  'Bono',
  'Devolución',
  'Venta de artículo',
  'Otro ingreso',
] as const

export const EXPENSE_CATEGORIES = [
  'Alimentación',
  'Transporte público',
  'Automóvil (bencina/peajes/estacionamiento)',
  'Mantención auto',
  'Seguro auto',
  'Arriendo',
  'Dividendo',
  'Servicios básicos',
  'Internet y telefonía',
  'Salud y farmacia',
  'Educación',
  'Entretenimiento y ocio',
  'Streaming y suscripciones',
  'Ropa y calzado',
  'Tecnología',
  'Supermercado',
  'Restaurantes y comida rápida',
  'Deporte y gimnasio',
  'Mascotas',
  'Regalos',
  'Transferencia enviada',
  'Préstamo pagado',
  'Otro gasto',
] as const

export const INVESTMENT_CATEGORIES = [
  'Fondo mutuo',
  'Acciones',
  'Criptomonedas',
  'AFP voluntaria',
  'Depósito a plazo',
  'Otro',
] as const

export const CATEGORIES_BY_TYPE: Record<TransactionType, readonly string[]> = {
  income: INCOME_CATEGORIES,
  expense: EXPENSE_CATEGORIES,
  investment: INVESTMENT_CATEGORIES,
}

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount))
}
