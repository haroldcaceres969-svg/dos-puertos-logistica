import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { getTripFormOptions } from '@/lib/trip-options'
import AppShell from '@/components/AppShell'
import TripForm from '@/components/TripForm'

export const dynamic = 'force-dynamic'

export default async function NuevoViajePage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { drivers, trucks } = await getTripFormOptions()

  return (
    <AppShell>
      <div className="mb-6 flex flex-col gap-2">
        <Link href="/viajes" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 w-fit">
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a viajes
        </Link>
        <h1 className="text-2xl font-bold text-balance">Nuevo Viaje</h1>
        <p className="text-slate-500 text-sm">Registra una nueva Orden de Trabajo</p>
      </div>
      <TripForm mode="create" drivers={drivers} trucks={trucks} />
    </AppShell>
  )
}
