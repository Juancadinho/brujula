import { getTasks } from '@/features/tasks/queries'
import { TasksClient } from '@/features/tasks/components/TasksClient'

export default async function TareasPage() {
  const tasks = await getTasks()
  const pendingCount = tasks.filter((t) => t.status === 'pending').length

  return (
    <div className="flex flex-col gap-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Tareas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pendingCount > 0
            ? `${pendingCount} ${pendingCount === 1 ? 'tarea pendiente' : 'tareas pendientes'}`
            : 'Todo al día'}
        </p>
      </div>

      <TasksClient tasks={tasks} />
    </div>
  )
}
