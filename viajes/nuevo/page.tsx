import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import AppShell from '@/components/AppShell'
import TripForm from '@/components/TripForm'

export default async function NuevoViajePage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Nuevo Viaje</h1>
        <p className="text-slate-500 text-sm">Registra una nueva Orden de Trabajo</p>
      </div>
      <TripForm mode="create" />
    </AppShell>
  )
}
