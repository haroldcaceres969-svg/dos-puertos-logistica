import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { getTripFormOptions } from '@/lib/trip-options'
import AppShell from '@/components/AppShell'
import TripForm, { emptyTripValues } from '@/components/TripForm'
import { createTrip } from '../actions'

export const dynamic = 'force-dynamic'

export default async function NuevoViajePage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { drivers, trucks } = await getTripFormOptions()

  return (
    <AppShell>
      <header className="mb-6 flex flex-col gap-2">
        <Link href="/viajes" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ArrowLeft size={16} />
          Viajes
        </Link>
        <h1 className="text-2xl font-bold">Nuevo Viaje</h1>
      </header>
      <TripForm
        action={createTrip}
        initialValues={emptyTripValues}
        drivers={drivers}
        trucks={trucks}
        submitLabel="Crear viaje"
      />
    </AppShell>
  )
}
