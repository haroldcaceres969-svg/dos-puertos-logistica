import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AppShell from '@/components/AppShell'
import { formatCurrency, formatNumber } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function ConductoresPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const drivers = await prisma.driver.findMany({
    include: {
      trucks: true,
      trips: true,
      advances: true,
    },
  })

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Conductores & Unidades</h1>
        <p className="text-slate-500 text-sm">Catálogo de recursos operativos</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {drivers.map((d) => {
          const totalKm = d.trips.reduce((s, t) => s + t.km, 0)
          const pendingAdv = d.advances.filter((a) => !a.applied).reduce((s, a) => s + a.amount, 0)
          return (
            <div key={d.id} className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{d.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Licencia: {d.license || '—'} · Tel: {d.phone || '—'}
                  </p>
                </div>
                <span className={d.active ? 'badge-green' : 'badge-red'}>
                  {d.active ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-500">Unidades</p>
                  <p className="font-medium">
                    {d.trucks.map((t) => t.plate).join(', ') || 'Sin asignar'}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-500">Viajes realizados</p>
                  <p className="font-medium">{d.trips.length}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-500">Km acumulados</p>
                  <p className="font-medium">{formatNumber(totalKm)}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-slate-500">Anticipos pendientes</p>
                  <p className="font-medium text-amber-600">{formatCurrency(pendingAdv)}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </AppShell>
  )
}
