import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calcNetProfit, calcEfficiency, formatCurrency, formatNumber, formatDate } from '@/lib/utils'
import AppShell from '@/components/AppShell'

export const dynamic = 'force-dynamic'

export default async function ReportesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const trips = await prisma.trip.findMany({
    orderBy: { tripDate: 'desc' },
  })

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Reportes & Métricas por Viaje</h1>
        <p className="text-slate-500 text-sm">
          Motor de rentabilidad y eficiencia operativa
        </p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-left text-slate-600">
              <th className="px-3 py-3">OT</th>
              <th className="px-3 py-3">Fecha</th>
              <th className="px-3 py-3 text-right">Ingreso Bruto</th>
              <th className="px-3 py-3 text-right">Gasto Total</th>
              <th className="px-3 py-3 text-right">Ganancia Neta</th>
              <th className="px-3 py-3 text-right">Q/km Cobro</th>
              <th className="px-3 py-3 text-right">Q/km Costo</th>
              <th className="px-3 py-3 text-right">Ganancia/km</th>
              <th className="px-3 py-3">Rentabilidad</th>
            </tr>
          </thead>
          <tbody>
            {trips.map((t) => {
              const profit = calcNetProfit({
                totalToInvoice: t.totalToInvoice,
                fuelCost: t.fuelCost,
                pilotRate: t.pilotRate,
                perDiem: t.perDiem,
                bonus: t.bonus,
              })
              const eff = calcEfficiency({
                totalToInvoice: t.totalToInvoice,
                fuelCost: t.fuelCost,
                pilotRate: t.pilotRate,
                perDiem: t.perDiem,
                bonus: t.bonus,
                km: t.km,
              })
              return (
                <tr key={t.id} className="border-b hover:bg-slate-50/80">
                  <td className="px-3 py-2.5 font-medium text-brand-700">{t.workOrder}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(t.tripDate)}</td>
                  <td className="px-3 py-2.5 text-right">{formatCurrency(profit.ingresoBruto)}</td>
                  <td className="px-3 py-2.5 text-right">{formatCurrency(profit.gastoTotal)}</td>
                  <td className={`px-3 py-2.5 text-right font-semibold ${profit.isProfit ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(profit.gananciaNeta)}
                  </td>
                  <td className="px-3 py-2.5 text-right">{formatCurrency(eff.cobroPorKm)}</td>
                  <td className="px-3 py-2.5 text-right">{formatCurrency(eff.costoPorKm)}</td>
                  <td className={`px-3 py-2.5 text-right ${eff.gananciaPorKm > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(eff.gananciaPorKm)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={profit.isProfit ? 'badge-green' : 'badge-red'}>
                      {profit.isProfit ? 'Ganancia' : 'Pérdida'}
                    </span>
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
