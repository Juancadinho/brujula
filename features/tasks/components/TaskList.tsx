'use client'

import { Check, Trash2, Calendar, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task, TaskPriority } from '../types'
import { toggleTaskStatus, deleteTask } from '../actions'

const PRIORITY: Record<TaskPriority, { label: string; className: string }> = {
  low: {
    label: 'Baja',
    className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  },
  medium: {
    label: 'Media',
    className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  high: {
    label: 'Alta',
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  },
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('es-CL', {
    day: 'numeric',
    month: 'short',
  })
}

export function TaskList({
  tasks,
  onEdit,
}: {
  tasks: Task[]
  onEdit: (task: Task) => void
}) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-16 text-center">
        <p className="text-sm text-muted-foreground">No hay tareas aún.</p>
        <p className="text-xs text-muted-foreground">
          Crea tu primera tarea usando el formulario.
        </p>
      </div>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {tasks.map((task) => (
        <li
          key={task.id}
          className="flex items-start gap-3 rounded-xl border bg-card p-4 transition-colors"
        >
          <form
            action={toggleTaskStatus.bind(null, task.id, task.status)}
            className="mt-0.5"
          >
            <button
              type="submit"
              aria-label={
                task.status === 'completed'
                  ? 'Marcar como pendiente'
                  : 'Marcar como completada'
              }
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded border-2 transition-colors',
                task.status === 'completed'
                  ? 'border-primary bg-primary'
                  : 'border-input hover:border-primary'
              )}
            >
              {task.status === 'completed' && (
                <Check className="size-3 text-primary-foreground" />
              )}
            </button>
          </form>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <span
              className={cn(
                'text-sm font-medium leading-snug',
                task.status === 'completed' && 'text-muted-foreground line-through'
              )}
            >
              {task.title}
            </span>

            {task.description && (
              <span className="line-clamp-2 text-xs text-muted-foreground">
                {task.description}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-xs font-medium',
                  PRIORITY[task.priority].className
                )}
              >
                {PRIORITY[task.priority].label}
              </span>

              {task.area && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {task.area}
                </span>
              )}

              {task.due_date && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="size-3" />
                  {formatDate(task.due_date)}
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Editar tarea"
              onClick={() => onEdit(task)}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <Pencil className="size-4" />
            </button>

            <form action={deleteTask.bind(null, task.id)}>
              <button
                type="submit"
                aria-label="Eliminar tarea"
                className="text-muted-foreground transition-colors hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  )
}
