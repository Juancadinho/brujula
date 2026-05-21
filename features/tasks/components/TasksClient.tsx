'use client'

import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus } from '../types'
import { TaskList } from './TaskList'
import { TaskForm } from './TaskForm'
import { TaskEditSheet } from './TaskEditSheet'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type StatusFilter = 'all' | TaskStatus

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'completed', label: 'Completadas' },
]

const AREAS = [
  'Universidad',
  'Trabajo',
  'Personal',
  'Proyectos',
  'Salud',
  'Finanzas',
  'Otro',
]

export function TasksClient({ tasks }: { tasks: Task[] }) {
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [areaFilter, setAreaFilter] = useState('all')

  function handleEdit(task: Task) {
    setSelectedTask(task)
    setEditOpen(true)
  }

  const filtered = useMemo(
    () =>
      tasks.filter((task) => {
        if (statusFilter !== 'all' && task.status !== statusFilter) return false
        if (areaFilter !== 'all' && task.area !== areaFilter) return false
        return true
      }),
    [tasks, statusFilter, areaFilter]
  )

  const hasActiveFilters = statusFilter !== 'all' || areaFilter !== 'all'

  return (
    <div className="flex flex-col gap-4">
      {/* Barra de herramientas */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Filtro de estado */}
        <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-1">
          {STATUS_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={cn(
                'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                statusFilter === value
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Filtro de área */}
        <Select
          value={areaFilter}
          onValueChange={(v) => setAreaFilter(v ?? 'all')}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Todas las áreas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las áreas</SelectItem>
            {AREAS.map((area) => (
              <SelectItem key={area} value={area}>
                {area}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="ml-auto">
          <Button onClick={() => setOpen(true)}>
            <Plus />
            Nueva tarea
          </Button>
        </div>
      </div>

      {/* Contador de resultados */}
      <p className="text-xs text-muted-foreground">
        {hasActiveFilters
          ? `${filtered.length} de ${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`
          : `${tasks.length} ${tasks.length === 1 ? 'tarea' : 'tareas'}`}
      </p>

      {/* Lista */}
      <TaskList tasks={filtered} onEdit={handleEdit} />

      {/* Sheet editar tarea */}
      {selectedTask && (
        <TaskEditSheet
          key={selectedTask.id}
          task={selectedTask}
          open={editOpen}
          onOpenChange={setEditOpen}
        />
      )}

      {/* Sheet nueva tarea */}
      <Sheet open={open} onOpenChange={(v) => setOpen(v)}>
        <SheetContent side="right" className="flex flex-col gap-0 overflow-y-auto p-0">
          <SheetHeader className="border-b px-6 py-4">
            <SheetTitle>Nueva tarea</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <TaskForm onSuccess={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
