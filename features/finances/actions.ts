'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  transactionSchema,
  savingsGoalSchema,
  addToGoalSchema,
  type TransactionFormState,
  type SavingsGoalFormState,
  type AddToGoalFormState,
} from './schema'

async function getAuthenticatedUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return { supabase, user }
}

// ──── TRANSACTIONS ────────────────────────────────────────────────────────────

export async function createTransaction(
  _prevState: TransactionFormState,
  formData: FormData
): Promise<TransactionFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const result = transactionSchema.safeParse({
    amount: formData.get('amount'),
    type: formData.get('type'),
    category: formData.get('category'),
    date: formData.get('date'),
    description: formData.get('description'),
  })

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten()
        .fieldErrors as TransactionFormState['fieldErrors'],
    }
  }

  const { error } = await supabase
    .from('transactions')
    .insert({ ...result.data, user_id: user.id })

  if (error) {
    console.error('[createTransaction]', error)
    return { error: 'No se pudo registrar la transacción. Intenta de nuevo.' }
  }

  revalidatePath('/finanzas')
  return { success: true }
}

export async function updateTransaction(
  _prevState: TransactionFormState,
  formData: FormData
): Promise<TransactionFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const id = formData.get('id') as string
  const result = transactionSchema.safeParse({
    amount: formData.get('amount'),
    type: formData.get('type'),
    category: formData.get('category'),
    date: formData.get('date'),
    description: formData.get('description'),
  })

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten()
        .fieldErrors as TransactionFormState['fieldErrors'],
    }
  }

  const { error } = await supabase
    .from('transactions')
    .update(result.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('[updateTransaction]', error)
    return { error: 'No se pudo actualizar la transacción.' }
  }

  revalidatePath('/finanzas')
  return { success: true }
}

export async function deleteTransaction(
  id: string,
  _formData: FormData
): Promise<void> {
  const { supabase, user } = await getAuthenticatedUser()
  await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
  revalidatePath('/finanzas')
}

// ──── SAVINGS GOALS ───────────────────────────────────────────────────────────

export async function createSavingsGoal(
  _prevState: SavingsGoalFormState,
  formData: FormData
): Promise<SavingsGoalFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const result = savingsGoalSchema.safeParse({
    name: formData.get('name'),
    target_amount: formData.get('target_amount'),
    current_amount: formData.get('current_amount'),
    target_date: formData.get('target_date'),
  })

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten()
        .fieldErrors as SavingsGoalFormState['fieldErrors'],
    }
  }

  const { error } = await supabase
    .from('savings_goals')
    .insert({ ...result.data, user_id: user.id })

  if (error) {
    console.error('[createSavingsGoal]', error)
    return { error: 'No se pudo crear la meta. Intenta de nuevo.' }
  }

  revalidatePath('/finanzas')
  return { success: true }
}

export async function updateSavingsGoal(
  _prevState: SavingsGoalFormState,
  formData: FormData
): Promise<SavingsGoalFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const id = formData.get('id') as string
  const result = savingsGoalSchema.safeParse({
    name: formData.get('name'),
    target_amount: formData.get('target_amount'),
    current_amount: formData.get('current_amount'),
    target_date: formData.get('target_date'),
  })

  if (!result.success) {
    return {
      fieldErrors: result.error.flatten()
        .fieldErrors as SavingsGoalFormState['fieldErrors'],
    }
  }

  const { error } = await supabase
    .from('savings_goals')
    .update(result.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('[updateSavingsGoal]', error)
    return { error: 'No se pudo actualizar la meta.' }
  }

  revalidatePath('/finanzas')
  return { success: true }
}

export async function deleteSavingsGoal(
  id: string,
  _formData: FormData
): Promise<void> {
  const { supabase, user } = await getAuthenticatedUser()
  await supabase
    .from('savings_goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)
  revalidatePath('/finanzas')
}

export async function addToSavingsGoal(
  _prevState: AddToGoalFormState,
  formData: FormData
): Promise<AddToGoalFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const result = addToGoalSchema.safeParse({
    id: formData.get('id'),
    amount: formData.get('amount'),
  })

  if (!result.success) {
    return { error: 'Monto inválido.' }
  }

  const { data: goal, error: fetchError } = await supabase
    .from('savings_goals')
    .select('current_amount')
    .eq('id', result.data.id)
    .eq('user_id', user.id)
    .single()

  if (fetchError || !goal) {
    return { error: 'Meta no encontrada.' }
  }

  const { error } = await supabase
    .from('savings_goals')
    .update({ current_amount: goal.current_amount + result.data.amount })
    .eq('id', result.data.id)
    .eq('user_id', user.id)

  if (error) {
    console.error('[addToSavingsGoal]', error)
    return { error: 'No se pudo actualizar la meta.' }
  }

  revalidatePath('/finanzas')
  return { success: true }
}
