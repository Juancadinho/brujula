'use client'

import { useActionState, useEffect, useState } from 'react'
import { createTask } from '../actions'
import { type TaskFormState } from '../schema'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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

export function TaskForm() {
  const [state, action, pending] = useActionState(createTask, initialState)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    if (state.success) setFormKey((k) => k + 1)
  }, [state.success])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nueva tarea</CardTitle>
      </CardHeader>
      <CardContent>
        <form key={formKey} action={action} className="flex flex-col gap-4">
          {state.error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.error}
            </p>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              name="title"
              placeholder="Nombre de la tarea"
              required
              aria-invalid={!!state.fieldErrors?.title}
            />
            {state.fieldErrors?.title && (
              <p className="text-xs text-destructive">{state.fieldErrors.title[0]}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Detalles opcionales..."
              rows={3}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Prioridad</Label>
            <Select name="priority" defaultValue="medium">
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Baja</SelectItem>
                <SelectItem value="medium">Media</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="area">Área</Label>
            <Input
              id="area"
              name="area"
              placeholder="Ej: Trabajo, Personal..."
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="due_date">Fecha límite</Label>
            <Input id="due_date" name="due_date" type="date" />
          </div>

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Guardando…' : 'Agregar tarea'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
