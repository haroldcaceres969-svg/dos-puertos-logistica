import { getServerSession } from 'next-auth'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import TripForm from '@/components/TripForm'

export const dynamic = 'force-dynamic'

export default async function EditarViajePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const { id } = await params

  const trip = await prisma.trip.findUnique({
    where: { id },
  })

  if (!trip) notFound()

  const initialData = {
    id: trip.id,
    workOrder: trip.workOrder,
    tripDate: trip.tripDate.toISOString().slice(0, 10),
    paymentDate: trip.paymentDate ? trip.paymentDate.toISOString().slice(0, 10) : '',
    weekNumber: trip.weekNumber?.toString() || '',
    container: trip.container,
    containerType: trip.containerType || '40 HC',
    origin: trip.origin,
    destination: trip.destination,
    segment: trip.segment || '',
    km: trip.km.toString(),
    fuelGallons: trip.fuelGallons.toString(),
    fuelCost: trip.fuelCost.toString(),
    perDiem: trip.perDiem.toString(),
    status: trip.status,
    subtotal: trip.subtotal.toString(),
    totalToInvoice: trip.totalToInvoice.toString(),
    pilotRate: trip.pilotRate.toString(),
    bonus: trip.bonus.toString(),
    discounts: trip.discounts.toString(),
    notes: trip.notes || '',
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Editar Viaje</h1>
        <p className="text-slate-500 text-sm">
          OT: <span className="font-medium text-brand-700">{trip.workOrder}</span>
        </p>
      </div>
      <TripForm mode="edit" initialData={initialData} />
    </AppShell>
  )
}
