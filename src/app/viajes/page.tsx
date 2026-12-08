import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calcNetProfit, formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import AppShell from '@/components/AppShell'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ViajesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const trips = await prisma.trip.findMany({
    include: { driver: true, truck: true },
    orderBy: { tripDate: 'desc' },
  })

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Viajes & Facturación</h1>
          <p className="text-slate-500 text-sm">{trips.length} registros</p>
        </div>
        <Link href="/viajes/nuevo" className="btn-primary">
          <Plus size={18} />
          Nuevo Viaje
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-600">
              <th className="px-4 py-3 font-medium">OT</th>
              <th className="px-4 py-3 font-medium">Fecha</th>
              <th className="px-4 py-3 font-medium">Contenedor</th>
              <th className="px-4 py-3 font-medium">Ruta</th>
              <th className="px-4 py-3 font-medium text-right">KM</th>
              <th className="px-4 py-3 font-medium text-right">Facturar</th>
              <th className="px-4 py-3 font-medium text-right">Ganancia Neta</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const { gananciaNeta, isProfit } = calcNetProfit({
                totalToInvoice: t.totalToInvoice,
                fuelCost: t.fuelCost,
                pilotRate: t.pilotRate,
                perDiem: t.perDiem,
                bonus: t.bonus,
              })
              return (
                <tr key={t.id} className="border-b hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-brand-700">
                    {t.workOrder}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatDate(t.tripDate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{t.container}</div>
                    <div className="text-xs text-slate-500">{t.containerType}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      {t.origin} → {t.destination}
                    </div>
                    <div className="text-xs text-slate-500 truncate max-w-[160px]">
                      {t.segment}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">{formatNumber(t.km)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(t.totalToInvoice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={
                        isProfit
                          ? 'text-emerald-600 font-semibold'
                          : 'text-red-600 font-semibold'
                      }
                    >
                      {formatCurrency(gananciaNeta)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/viajes/${t.id}`}
                      className="text-brand-600 hover:underline text-xs font-medium"
                    >
                      Editar
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    TERMINADO: 'badge-green',
    EN_TRANSITO: 'badge-blue',
    PENDIENTE: 'badge-yellow',
    FACTURADO: 'badge-blue',
    CANCELADO: 'badge-red',
  }
  return (
    <span className={map[status] || 'badge-gray'}>
      {status.replace('_', ' ')}
    </span>
  )
}
