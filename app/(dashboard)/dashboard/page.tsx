import { createClient } from '@/lib/supabase/server'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'
import {
  CheckCircle2,
  TrendingUp,
  BookOpen,
  Boxes,
} from 'lucide-react'

const summaryCards = [
  {
    title: 'Tareas pendientes',
    icon: CheckCircle2,
    value: '—',
    description: 'Sin tareas registradas aún',
  },
  {
    title: 'Balance del mes',
    icon: TrendingUp,
    value: '—',
    description: 'Sin movimientos registrados',
  },
  {
    title: 'Próximas entregas',
    icon: BookOpen,
    value: '—',
    description: 'Sin entregas próximas',
  },
  {
    title: 'Proyectos activos',
    icon: Boxes,
    value: '—',
    description: 'Sin proyectos en curso',
  },
]

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const displayName = (user?.user_metadata?.full_name as string | undefined) ?? 'Usuario'

  return (
    <div className="flex flex-col gap-8 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Hola, {displayName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Aquí tienes un resumen de tu actividad.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ title, icon: Icon, value, description }) => (
          <Card key={title}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {title}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-3xl font-bold tracking-tight">{value}</p>
              <CardDescription className="mt-1">{description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
