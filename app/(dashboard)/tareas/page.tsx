import { getTasks } from '@/features/tasks/queries'
import { TaskForm } from '@/features/tasks/components/TaskForm'
import { TaskList } from '@/features/tasks/components/TaskList'

export default async function TareasPage() {
  const tasks = await getTasks()
  const pendingCount = tasks.filter((t) => t.status === 'pending').length

  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tareas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pendingCount > 0
            ? `${pendingCount} ${pendingCount === 1 ? 'tarea pendiente' : 'tareas pendientes'}`
            : 'Todo al día'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_1fr]">
        <TaskForm />
        <TaskList tasks={tasks} />
      </div>
    </div>
  )
}
