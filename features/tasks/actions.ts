'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { taskSchema, type TaskFormState } from './schema'
import type { TaskStatus } from './types'

async function getAuthenticatedUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return { supabase, user }
}

export async function createTask(
  _prevState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const result = taskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    priority: formData.get('priority'),
    area: formData.get('area'),
    due_date: formData.get('due_date'),
  })

  if (!result.success) {
    return { fieldErrors: result.error.flatten().fieldErrors as TaskFormState['fieldErrors'] }
  }

  const { error } = await supabase.from('tasks').insert({
    ...result.data,
    user_id: user.id,
    status: 'pending',
  })

  if (error) {
    console.error('[createTask]', error)
    return { error: 'No se pudo crear la tarea. Intenta de nuevo.' }
  }

  revalidatePath('/tareas')
  return { success: true }
}

export async function updateTask(
  _prevState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const { supabase, user } = await getAuthenticatedUser()

  const id = formData.get('id') as string
  const result = taskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    priority: formData.get('priority'),
    area: formData.get('area'),
    due_date: formData.get('due_date'),
  })

  if (!result.success) {
    return { fieldErrors: result.error.flatten().fieldErrors as TaskFormState['fieldErrors'] }
  }

  const { error } = await supabase
    .from('tasks')
    .update(result.data)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    console.error('[updateTask]', error)
    return { error: 'No se pudo actualizar la tarea.' }
  }

  revalidatePath('/tareas')
  return { success: true }
}

export async function deleteTask(id: string, _formData: FormData): Promise<void> {
  const { supabase, user } = await getAuthenticatedUser()
  await supabase.from('tasks').delete().eq('id', id).eq('user_id', user.id)
  revalidatePath('/tareas')
}

export async function toggleTaskStatus(
  id: string,
  currentStatus: TaskStatus,
  _formData: FormData
): Promise<void> {
  const { supabase, user } = await getAuthenticatedUser()
  const newStatus: TaskStatus = currentStatus === 'pending' ? 'completed' : 'pending'
  await supabase
    .from('tasks')
    .update({ status: newStatus })
    .eq('id', id)
    .eq('user_id', user.id)
  revalidatePath('/tareas')
}
