import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calcNetProfit, formatCurrency, formatNumber } from '@/lib/utils'
import AppShell from '@/components/AppShell'
import DashboardCharts from '@/components/DashboardCharts'
import {
  TrendingUp,
  TrendingDown,
  Truck,
  Fuel,
  Wallet,
  MapPin,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const trips = await prisma.trip.findMany({
    include: { driver: true },
    orderBy: { tripDate: 'desc' },
  })

  // Aggregates
  let totalIngreso = 0
  let totalGasto = 0
  let totalKm = 0
  let totalFuelCost = 0
  let totalPilotPay = 0
  let totalPerDiem = 0
  let totalBonus = 0
  let profitCount = 0
  let lossCount = 0

  const tripMetrics = trips.map((t) => {
    const m = calcNetProfit({
      totalToInvoice: t.totalToInvoice,
      fuelCost: t.fuelCost,
      pilotRate: t.pilotRate,
      perDiem: t.perDiem,
      bonus: t.bonus,
    })
    totalIngreso += m.ingresoBruto
    totalGasto += m.gastoTotal
    totalKm += t.km
    totalFuelCost += t.fuelCost
    totalPilotPay += t.pilotRate
    totalPerDiem += t.perDiem
    totalBonus += t.bonus
    if (m.isProfit) profitCount++
    else lossCount++
    return {
      workOrder: t.workOrder,
      gananciaNeta: m.gananciaNeta,
      gastoTotal: m.gastoTotal,
      ingresoBruto: m.ingresoBruto,
      km: t.km,
      tripDate: t.tripDate.toISOString().slice(0, 10),
    }
  })

  const gananciaNetaTotal = totalIngreso - totalGasto
  const eficienciaPromedio = totalKm > 0 ? gananciaNetaTotal / totalKm : 0

  const pendingAdvances = await prisma.advance.aggregate({
    where: { applied: false },
    _sum: { amount: true },
  })

  const cards = [
    {
      title: 'Ganancia Neta Total',
      value: formatCurrency(gananciaNetaTotal),
      icon: gananciaNetaTotal >= 0 ? TrendingUp : TrendingDown,
      color: gananciaNetaTotal >= 0 ? 'text-emerald-600' : 'text-red-600',
      bg: gananciaNetaTotal >= 0 ? 'bg-emerald-50' : 'bg-red-50',
    },
    {
      title: 'Ingresos Brutos',
      value: formatCurrency(totalIngreso),
      icon: Wallet,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Gastos Operativos',
      value: formatCurrency(totalGasto),
      icon: Fuel,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: 'Km Totales',
      value: formatNumber(totalKm),
      icon: MapPin,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      title: 'Eficiencia (Q/km)',
      value: formatCurrency(eficienciaPromedio),
      icon: TrendingUp,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      title: 'Anticipos Pendientes',
      value: formatCurrency(pendingAdvances._sum.amount || 0),
      icon: Truck,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
  ]

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Resumen operativo · {trips.length} viajes registrados
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.title} className="card p-5 flex items-start gap-4">
            <div className={`p-3 rounded-xl ${c.bg}`}>
              <c.icon className={c.color} size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{c.title}</p>
              <p className={`text-xl font-bold mt-0.5 ${c.color}`}>{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 text-sm">
        <div className="card p-3 text-center">
          <p className="text-slate-500">Viajes con ganancia</p>
          <p className="text-lg font-semibold text-emerald-600">{profitCount}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-slate-500">Viajes con pérdida</p>
          <p className="text-lg font-semibold text-red-600">{lossCount}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-slate-500">Combustible</p>
          <p className="text-lg font-semibold">{formatCurrency(totalFuelCost)}</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-slate-500">Pago pilotos + viáticos</p>
          <p className="text-lg font-semibold">
            {formatCurrency(totalPilotPay + totalPerDiem + totalBonus)}
          </p>
        </div>
      </div>

      <DashboardCharts data={tripMetrics} />
    </AppShell>
  )
}
