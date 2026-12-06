import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import AppShell from '@/components/AppShell'

export const dynamic = 'force-dynamic'

export default async function LiquidacionesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const trips = await prisma.trip.findMany({
    include: { driver: true },
    orderBy: { paymentDate: 'desc' },
  })

  const advances = await prisma.advance.findMany({
    include: { driver: true },
    orderBy: { date: 'desc' },
  })

  // Group by driver for summary
  const byDriver = new Map<string, { name: string; totalPay: number; totalDiscounts: number; trips: number }>()
  for (const t of trips) {
    const key = t.driverId || 'sin-asignar'
    const name = t.driver?.name || 'Sin asignar'
    const prev = byDriver.get(key) || { name, totalPay: 0, totalDiscounts: 0, trips: 0 }
    const net = (t.pilotRate || 0) + (t.perDiem || 0) + (t.bonus || 0) - (t.discounts || 0)
    prev.totalPay += net
    prev.totalDiscounts += t.discounts || 0
    prev.trips += 1
    byDriver.set(key, prev)
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Liquidaciones a Conductores</h1>
        <p className="text-slate-500 text-sm">Control de pagos, viáticos, bonos y anticipos</p>
      </div>

      {/* Resumen por piloto */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {Array.from(byDriver.values()).map((d) => (
          <div key={d.name} className="card p-5">
            <h3 className="font-semibold text-lg">{d.name}</h3>
            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-slate-500">Viajes</p>
                <p className="font-semibold">{d.trips}</p>
              </div>
              <div>
                <p className="text-slate-500">Neto a pagar</p>
                <p className="font-semibold text-emerald-600">{formatCurrency(d.totalPay)}</p>
              </div>
              <div>
                <p className="text-slate-500">Descuentos</p>
                <p className="font-semibold text-red-600">{formatCurrency(d.totalDiscounts)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabla de liquidaciones */}
      <div className="card overflow-x-auto mb-8">
        <h3 className="font-semibold p-4 border-b">Detalle de pagos por OT</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-600">
              <th className="px-4 py-3">Fecha Pago</th>
              <th className="px-4 py-3">OT</th>
              <th className="px-4 py-3">Segmento</th>
              <th className="px-4 py-3 text-right">Tarifa Piloto</th>
              <th className="px-4 py-3 text-right">Viáticos</th>
              <th className="px-4 py-3 text-right">Bonos</th>
              <th className="px-4 py-3 text-right">Descuentos</th>
              <th className="px-4 py-3 text-right">Neto</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const net = (t.pilotRate || 0) + (t.perDiem || 0) + (t.bonus || 0) - (t.discounts || 0)
              return (
                <tr key={t.id} className="border-b hover:bg-slate-50/80">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(t.paymentDate)}</td>
                  <td className="px-4 py-3 font-medium text-brand-700">{t.workOrder}</td>
                  <td className="px-4 py-3 max-w-[180px] truncate">{t.segment}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(t.pilotRate)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(t.perDiem)}</td>
                  <td className="px-4 py-3 text-right">{formatCurrency(t.bonus)}</td>
                  <td className="px-4 py-3 text-right text-red-600">{formatCurrency(t.discounts)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatCurrency(net)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Anticipos */}
      <div className="card overflow-x-auto">
        <h3 className="font-semibold p-4 border-b">Historial de Anticipos</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-600">
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Conductor</th>
              <th className="px-4 py-3">Descripción</th>
              <th className="px-4 py-3 text-right">Monto</th>
              <th className="px-4 py-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {advances.map((a) => (
              <tr key={a.id} className="border-b">
                <td className="px-4 py-3">{formatDate(a.date)}</td>
                <td className="px-4 py-3">{a.driver.name}</td>
                <td className="px-4 py-3">{a.description}</td>
                <td className="px-4 py-3 text-right font-medium">{formatCurrency(a.amount)}</td>
                <td className="px-4 py-3">
                  <span className={a.applied ? 'badge-green' : 'badge-yellow'}>
                    {a.applied ? 'Aplicado' : 'Pendiente'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}
