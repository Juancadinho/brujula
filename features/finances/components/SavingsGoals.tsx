'use client'

import { useActionState, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, PiggyBank, Calendar } from 'lucide-react'
import type { SavingsGoal } from '../types'
import { formatCLP } from '../types'
import {
  createSavingsGoal,
  updateSavingsGoal,
  deleteSavingsGoal,
  addToSavingsGoal,
} from '../actions'
import type { SavingsGoalFormState, AddToGoalFormState } from '../schema'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

// ──── Goal form (create / edit) ───────────────────────────────────────────────

const goalInitial: SavingsGoalFormState = {}

function GoalFormFields({
  goal,
  onCancel,
}: {
  goal?: SavingsGoal
  onCancel: () => void
}) {
  const isEdit = !!goal
  const action = isEdit ? updateSavingsGoal : createSavingsGoal
  const [state, formAction, pending] = useActionState(action, goalInitial)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    if (state.success) {
      setFormKey((k) => k + 1)
      onCancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success])

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      {isEdit && <input type="hidden" name="id" value={goal.id} />}

      {state.error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="goal-name">Nombre de la meta *</Label>
        <Input
          id="goal-name"
          name="name"
          placeholder="Ej: Fondo de emergencia"
          defaultValue={goal?.name ?? ''}
          required
          aria-invalid={!!state.fieldErrors?.name}
        />
        {state.fieldErrors?.name && (
          <p className="text-xs text-destructive">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="target-amount">Monto objetivo (CLP) *</Label>
        <Input
          id="target-amount"
          name="target_amount"
          type="number"
          min="1"
          step="1"
          placeholder="Ej: 1000000"
          defaultValue={goal?.target_amount ?? ''}
          required
          aria-invalid={!!state.fieldErrors?.target_amount}
        />
        {state.fieldErrors?.target_amount && (
          <p className="text-xs text-destructive">
            {state.fieldErrors.target_amount[0]}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="current-amount">Monto actual (CLP)</Label>
        <Input
          id="current-amount"
          name="current_amount"
          type="number"
          min="0"
          step="1"
          placeholder="0"
          defaultValue={goal?.current_amount ?? 0}
          aria-invalid={!!state.fieldErrors?.current_amount}
        />
        {state.fieldErrors?.current_amount && (
          <p className="text-xs text-destructive">
            {state.fieldErrors.current_amount[0]}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="target-date">Fecha objetivo</Label>
        <Input
          id="target-date"
          name="target_date"
          type="date"
          defaultValue={goal?.target_date ?? ''}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear meta'}
        </Button>
      </div>
    </form>
  )
}

// ──── Add-to-goal form ────────────────────────────────────────────────────────

const addInitial: AddToGoalFormState = {}

function AddToGoalFormFields({
  goalId,
  onCancel,
}: {
  goalId: string
  onCancel: () => void
}) {
  const [state, formAction, pending] = useActionState(addToSavingsGoal, addInitial)
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    if (state.success) {
      setFormKey((k) => k + 1)
      onCancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success])

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={goalId} />

      {state.error && (
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="add-amount">Monto a agregar (CLP) *</Label>
        <Input
          id="add-amount"
          name="amount"
          type="number"
          min="1"
          step="1"
          placeholder="Ej: 50000"
          required
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={pending} className="flex-1">
          {pending ? 'Guardando…' : 'Agregar'}
        </Button>
      </div>
    </form>
  )
}

// ──── Main component ──────────────────────────────────────────────────────────

export function SavingsGoals({ goals }: { goals: SavingsGoal[] }) {
  const [createOpen, setCreateOpen] = useState(false)
  const [editGoal, setEditGoal] = useState<SavingsGoal | null>(null)
  const [addGoal, setAddGoal] = useState<SavingsGoal | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold">Metas de ahorro</h2>
          <p className="text-xs text-muted-foreground">
            {goals.length} {goals.length === 1 ? 'meta' : 'metas'}
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Nueva meta
        </Button>
      </div>

      {goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed py-12 text-center">
          <PiggyBank className="size-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No tienes metas de ahorro aún.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {goals.map((goal) => {
            const pct = goal.target_amount > 0
              ? Math.min((goal.current_amount / goal.target_amount) * 100, 100)
              : 0
            const completed = pct >= 100

            return (
              <li
                key={goal.id}
                className="flex flex-col gap-3 rounded-xl border bg-card p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="font-medium leading-snug">{goal.name}</span>
                    {goal.target_date && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="size-3" />
                        Fecha objetivo:{' '}
                        {new Date(goal.target_date + 'T12:00:00').toLocaleDateString(
                          'es-CL',
                          { day: 'numeric', month: 'short', year: 'numeric' }
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-xs"
                      onClick={() => setAddGoal(goal)}
                      disabled={completed}
                    >
                      <Plus className="size-3" />
                      Agregar
                    </Button>
                    <button
                      type="button"
                      aria-label="Editar meta"
                      onClick={() => setEditGoal(goal)}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <form action={deleteSavingsGoal.bind(null, goal.id)}>
                      <button
                        type="submit"
                        aria-label="Eliminar meta"
                        className="text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </form>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">
                      {formatCLP(goal.current_amount)}
                    </span>
                    <span className="text-muted-foreground">
                      {formatCLP(goal.target_amount)}
                    </span>
                  </div>
                  <Progress value={pct} />
                  <p className="text-right text-xs text-muted-foreground">
                    {completed ? '¡Meta alcanzada! 🎉' : `${Math.round(pct)}% completado`}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Sheet: nueva meta */}
      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent side="right" className="flex flex-col gap-0 overflow-y-auto p-0">
          <SheetHeader className="border-b px-6 py-4">
            <SheetTitle>Nueva meta de ahorro</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            {createOpen && (
              <GoalFormFields onCancel={() => setCreateOpen(false)} />
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Sheet: editar meta */}
      {editGoal && (
        <Sheet
          open={!!editGoal}
          onOpenChange={(v) => { if (!v) setEditGoal(null) }}
        >
          <SheetContent side="right" className="flex flex-col gap-0 overflow-y-auto p-0">
            <SheetHeader className="border-b px-6 py-4">
              <SheetTitle>Editar meta</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <GoalFormFields
                key={editGoal.id}
                goal={editGoal}
                onCancel={() => setEditGoal(null)}
              />
            </div>
          </SheetContent>
        </Sheet>
      )}

      {/* Sheet: agregar ahorro */}
      {addGoal && (
        <Sheet
          open={!!addGoal}
          onOpenChange={(v) => { if (!v) setAddGoal(null) }}
        >
          <SheetContent side="right" className="flex flex-col gap-0 overflow-y-auto p-0">
            <SheetHeader className="border-b px-6 py-4">
              <SheetTitle>Agregar ahorro — {addGoal.name}</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <AddToGoalFormFields
                key={addGoal.id}
                goalId={addGoal.id}
                onCancel={() => setAddGoal(null)}
              />
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
