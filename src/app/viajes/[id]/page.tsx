import { getServerSession } from 'next-auth'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getTripFormOptions } from '@/lib/trip-options'
import AppShell from '@/components/AppShell'
import TripForm, { type TripFormValues } from '@/components/TripForm'
import { updateTrip } from '../actions'

export const dynamic = 'force-dynamic'

const toDateInput = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : '')

export default async function EditarViajePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { id } = await params
  const [trip, { drivers, trucks }] = await Promise.all([
    prisma.trip.findUnique({ where: { id } }),
    getTripFormOptions(),
  ])
  if (!trip) notFound()

  const initialValues: TripFormValues = {
    workOrder: trip.workOrder,
    tripDate: toDateInput(trip.tripDate),
    paymentDate: toDateInput(trip.paymentDate),
    weekNumber: trip.weekNumber?.toString() ?? '',
    container: trip.container,
    containerType: trip.containerType ?? '',
    origin: trip.origin,
    destination: trip.destination,
    segment: trip.segment ?? '',
    km: String(trip.km),
    fuelGallons: String(trip.fuelGallons),
    fuelCost: String(trip.fuelCost),
    pilotRate: String(trip.pilotRate),
    perDiem: String(trip.perDiem),
    bonus: String(trip.bonus),
    discounts: String(trip.discounts),
    subtotal: String(trip.subtotal),
    totalToInvoice: String(trip.totalToInvoice),
    invoiceNumber: trip.invoiceNumber ?? '',
    status: trip.status,
    driverId: trip.driverId ?? '',
    truckId: trip.truckId ?? '',
    notes: trip.notes ?? '',
  }

  // Keep inactive-but-assigned driver/truck selectable so editing doesn't silently unassign them.
  if (trip.driverId && !drivers.some((d) => d.id === trip.driverId)) {
    const d = await prisma.driver.findUnique({ where: { id: trip.driverId }, select: { id: true, name: true } })
    if (d) drivers.push({ id: d.id, label: `${d.name} (inactivo)` })
  }
  if (trip.truckId && !trucks.some((t) => t.id === trip.truckId)) {
    const t = await prisma.truck.findUnique({ where: { id: trip.truckId }, select: { id: true, plate: true } })
    if (t) trucks.push({ id: t.id, label: `${t.plate} (inactivo)` })
  }

  return (
    <AppShell>
      <header className="mb-6 flex flex-col gap-2">
        <Link href="/viajes" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700">
          <ArrowLeft size={16} />
          Viajes
        </Link>
        <h1 className="text-2xl font-bold">Editar Viaje {trip.workOrder}</h1>
      </header>
      <TripForm
        action={updateTrip.bind(null, trip.id)}
        initialValues={initialValues}
        drivers={drivers}
        trucks={trucks}
        submitLabel="Guardar cambios"
      />
    </AppShell>
  )
}
