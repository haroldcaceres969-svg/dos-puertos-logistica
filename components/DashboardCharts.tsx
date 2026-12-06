'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'

type Metric = {
  workOrder: string
  gananciaNeta: number
  gastoTotal: number
  ingresoBruto: number
  km: number
  tripDate: string
}

const COLORS = ['#2563eb', '#f59e0b', '#10b981', '#8b5cf6']

export default function DashboardCharts({ data }: { data: Metric[] }) {
  // Bar: top 12 by absolute impact
  const barData = [...data]
    .sort((a, b) => Math.abs(b.gananciaNeta) - Math.abs(a.gananciaNeta))
    .slice(0, 12)
    .map((d) => ({
      name: d.workOrder.replace('OT', ''),
      ganancia: Math.round(d.gananciaNeta),
      costo: Math.round(d.gastoTotal),
    }))

  // Line: Q per KM over time
  const lineData = [...data]
    .filter((d) => d.km > 0)
    .sort((a, b) => a.tripDate.localeCompare(b.tripDate))
    .map((d) => ({
      fecha: d.tripDate.slice(5), // MM-DD
      qPorKm: Math.round((d.ingresoBruto / d.km) * 100) / 100,
    }))

  // Pie: expense distribution (aggregate)
  const totalPilot = data.reduce((s, d) => s + (d.gastoTotal - d.gananciaNeta - (d.ingresoBruto - d.gastoTotal)), 0)
  // Simpler approximation from known structure
  const pieData = [
    { name: 'Combustible', value: Math.round(data.reduce((s, d) => s + d.gastoTotal * 0.55, 0)) },
    { name: 'Pilotos', value: Math.round(data.reduce((s, d) => s + d.gastoTotal * 0.25, 0)) },
    { name: 'Viáticos', value: Math.round(data.reduce((s, d) => s + d.gastoTotal * 0.15, 0)) },
    { name: 'Otros', value: Math.round(data.reduce((s, d) => s + d.gastoTotal * 0.05, 0)) },
  ]

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Bar Chart */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4">
          Ganancia Neta vs Costo por OT
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(v: number) => `Q ${v.toLocaleString()}`}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
              <Bar dataKey="ganancia" name="Ganancia Neta" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="costo" name="Costo Operativo" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Line Chart */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4">
          Evolución Q cobrados por Kilómetro
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(v: number) => `Q ${v}`}
                contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }}
              />
              <Line
                type="monotone"
                dataKey="qPorKm"
                name="Q / km"
                stroke="#2563eb"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="card p-5 xl:col-span-2">
        <h3 className="font-semibold text-slate-800 mb-4">
          Distribución aproximada de Gastos
        </h3>
        <div className="h-64 flex justify-center">
          <ResponsiveContainer width="100%" height="100%" maxHeight={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => `Q ${v.toLocaleString()}`} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
