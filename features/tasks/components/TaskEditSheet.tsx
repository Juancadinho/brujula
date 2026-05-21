'use client'

import { useActionState, useEffect } from 'react'
import { updateTask } from '../actions'
import { type TaskFormState } from '../schema'
import type { Task } from '../types'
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

const initialState: TaskFormState = {}

export function TaskEditSheet({
  task,
  open,
  onOpenChange,
}: {
  task: Task
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [state, action, pending] = useActionState(updateTask, initialState)

  useEffect(() => {
    if (state.success) onOpenChange(false)
    // onOpenChange es estable en TasksClient; el efecto sólo importa state.success
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col gap-0 p-0">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>Editar tarea</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <form action={action} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={task.id} />

            {state.error && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {state.error}
              </p>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-title">Título *</Label>
              <Input
                id="edit-title"
                name="title"
                defaultValue={task.title}
                required
                aria-invalid={!!state.fieldErrors?.title}
              />
              {state.fieldErrors?.title && (
                <p className="text-xs text-destructive">{state.fieldErrors.title[0]}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-description">Descripción</Label>
              <Textarea
                id="edit-description"
                name="description"
                defaultValue={task.description ?? ''}
                rows={3}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Prioridad</Label>
              <Select name="priority" defaultValue={task.priority}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baja</SelectItem>
                  <SelectItem value="medium">Media</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Área</Label>
              <Select name="area" defaultValue={task.area ?? undefined}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Sin área" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Universidad">Universidad</SelectItem>
                  <SelectItem value="Trabajo">Trabajo</SelectItem>
                  <SelectItem value="Personal">Personal</SelectItem>
                  <SelectItem value="Proyectos">Proyectos</SelectItem>
                  <SelectItem value="Salud">Salud</SelectItem>
                  <SelectItem value="Finanzas">Finanzas</SelectItem>
                  <SelectItem value="Otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-due-date">Fecha límite</Label>
              <Input
                id="edit-due-date"
                name="due_date"
                type="date"
                defaultValue={task.due_date ?? ''}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={pending} className="flex-1">
                {pending ? 'Guardando…' : 'Guardar cambios'}
              </Button>
            </div>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
