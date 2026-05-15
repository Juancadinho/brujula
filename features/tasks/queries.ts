import { createClient } from '@/lib/supabase/server'
import type { Task } from './types'

export async function getTasks(): Promise<Task[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[getTasks]', error)
    return []
  }

  return (data ?? []) as Task[]
}
