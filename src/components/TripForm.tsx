'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Save, Trash2 } from 'lucide-react'
import { calcNetProfit, cn, formatCurrency } from '@/lib/utils'

export type TripFormData = {
  workOrder: string
  tripDate: string
  paymentDate: string
  weekNumber: string
  container: string
  containerType: string
  origin: string
  destination: string
  segment: string
  km: string
  fuelGallons: string
  fuelCost: string
  perDiem: string
  status: string
  subtotal: string
  totalToInvoice: string
  invoiceNumber: string
  pilotRate: string
  bonus: string
  discounts: string
  notes: string
  driverId: string
  truckId: string
}

export type SelectOption = { id: string; label: string; driverId?: string | null }

const emptyForm: TripFormData = {
  workOrder: '',
  tripDate: '',
  paymentDate: '',
  weekNumber: '',
  container: '',
  containerType: '40 HC',
  origin: 'PB',
  destination: '',
  segment: '',
  km: '',
  fuelGallons: '',
  fuelCost: '',
  perDiem: '',
  status: 'PENDIENTE',
  subtotal: '',
  totalToInvoice: '',
  invoiceNumber: '',
  pilotRate: '500',
  bonus: '0',
  discounts: '0',
  notes: '',
  driverId: '',
  truckId: '',
}

const numericFields = [
  'km',
  'fuelGallons',
  'fuelCost',
  'perDiem',
  'subtotal',
  'totalToInvoice',
  'pilotRate',
  'bonus',
  'discounts',
] as const

type Props = {
  mode: 'create' | 'edit'
  initialData?: Partial<TripFormData> & { id?: string }
  drivers: SelectOption[]
  trucks: SelectOption[]
  canDelete?: boolean
}

export default function TripForm({ mode, initialData, drivers, trucks, canDelete }: Props) {
  const router = useRouter()
  const [form, setForm] = useState<TripFormData>({ ...emptyForm, ...initialData })
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const num = (v: string) => Number(v) || 0
  const metrics = calcNetProfit({
    totalToInvoice: num(form.totalToInvoice),
    fuelCost: num(form.fuelCost),
    pilotRate: num(form.pilotRate),
    perDiem: num(form.perDiem),
    bonus: num(form.bonus),
  })
  const driverPayment = num(form.pilotRate) + num(form.perDiem) + num(form.bonus) - num(form.discounts)
  const profitPerKm = num(form.km) > 0 ? metrics.gananciaNeta / num(form.km) : 0

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'truckId' && value && !prev.driverId) {
        const truck = trucks.find((t) => t.id === value)
        if (truck?.driverId) next.driverId = truck.driverId
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload: Record<string, unknown> = {
      ...form,
      weekNumber: form.weekNumber ? Number(form.weekNumber) : null,
    }
    for (const field of numericFields) payload[field] = num(form[field])

    try {
      const url = mode === 'create' ? '/api/trips' : `/api/trips/${initialData?.id}`
      const res = await fetch(url, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al guardar')
      }

      router.push('/viajes')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar el viaje')
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!initialData?.id) return
    if (!window.confirm(`¿Eliminar el viaje ${form.workOrder}? Esta acción no se puede deshacer.`)) return
    setDeleting(true)
    setError('')
    try {
      const res = await fetch(`/api/trips/${initialData.id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Error al eliminar')
      }
      router.push('/viajes')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar el viaje')
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col xl:flex-row gap-6 items-start">
      <div className="card p-6 flex flex-col gap-8 w-full xl:flex-1">
        {error && (
          <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <Section title="Datos del Viaje">
          <Field label="Orden de Trabajo (OT)" name="workOrder" required>
            <input id="workOrder" name="workOrder" className="input" value={form.workOrder} onChange={handleChange} required maxLength={50} placeholder="OT399445" />
          </Field>
          <Field label="Fecha del Viaje" name="tripDate" required>
            <input id="tripDate" type="date" name="tripDate" className="input" value={form.tripDate} onChange={handleChange} required />
          </Field>
          <Field label="Fecha de Pago" name="paymentDate">
            <input id="paymentDate" type="date" name="paymentDate" className="input" value={form.paymentDate} onChange={handleChange} />
          </Field>
          <Field label="Semana (WK)" name="weekNumber">
            <input id="weekNumber" type="number" min={1} max={53} name="weekNumber" className="input" value={form.weekNumber} onChange={handleChange} placeholder="48" />
          </Field>
          <Field label="Estado" name="status">
            <select id="status" name="status" className="input" value={form.status} onChange={handleChange}>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_TRANSITO">En Tránsito</option>
              <option value="TERMINADO">Terminado</option>
              <option value="FACTURADO">Facturado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </Field>
          <Field label="No. de Factura" name="invoiceNumber">
            <input id="invoiceNumber" name="invoiceNumber" className="input" value={form.invoiceNumber} onChange={handleChange} maxLength={50} placeholder="FAC-0001" />
          </Field>
        </Section>

        <Section title="Piloto y Unidad">
          <Field label="Unidad (placa)" name="truckId">
            <select id="truckId" name="truckId" className="input" value={form.truckId} onChange={handleChange}>
              <option value="">Sin asignar</option>
              {trucks.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Piloto" name="driverId">
            <select id="driverId" name="driverId" className="input" value={form.driverId} onChange={handleChange}>
              <option value="">Sin asignar</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>{d.label}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section title="Contenedor y Ruta">
          <Field label="Contenedor" name="container" required>
            <input id="container" name="container" className="input uppercase" value={form.container} onChange={handleChange} required maxLength={30} placeholder="TLLU8928234" />
          </Field>
          <Field label="Tipo de Contenedor" name="containerType">
            <select id="containerType" name="containerType" className="input" value={form.containerType} onChange={handleChange}>
              <option value="40 HC">40 HC</option>
              <option value="40 refer">40 refer</option>
              <option value="40 Dry">40 Dry</option>
              <option value="20 HC">20 HC</option>
              <option value="20 Dry">20 Dry</option>
            </select>
          </Field>
          <Field label="Origen" name="origin" required>
            <input id="origin" name="origin" className="input" value={form.origin} onChange={handleChange} required maxLength={100} placeholder="PB" />
          </Field>
          <Field label="Destino" name="destination" required>
            <input id="destination" name="destination" className="input" value={form.destination} onChange={handleChange} required maxLength={100} placeholder="Siquinala" />
          </Field>
          <Field label="Segmento" name="segment" className="sm:col-span-2">
            <input id="segment" name="segment" className="input" value={form.segment} onChange={handleChange} maxLength={100} placeholder="GT-STC-SQL-STC" />
          </Field>
        </Section>

        <Section title="Kilómetros, Combustible y Facturación">
          <NumberField label="KM Recorridos" name="km" value={form.km} onChange={handleChange} />
          <NumberField label="Galones Combustible" name="fuelGallons" value={form.fuelGallons} onChange={handleChange} />
          <NumberField label="Costo Combustible (Q)" name="fuelCost" value={form.fuelCost} onChange={handleChange} />
          <NumberField label="Subtotal (Q)" name="subtotal" value={form.subtotal} onChange={handleChange} />
          <NumberField label="Total a Facturar (Q)" name="totalToInvoice" value={form.totalToInvoice} onChange={handleChange} />
        </Section>

        <Section title="Pago al Piloto">
          <NumberField label="Tarifa Piloto (Q)" name="pilotRate" value={form.pilotRate} onChange={handleChange} />
          <NumberField label="Viáticos (Q)" name="perDiem" value={form.perDiem} onChange={handleChange} />
          <NumberField label="Bonos / Otros (Q)" name="bonus" value={form.bonus} onChange={handleChange} />
          <NumberField label="Descuentos / Anticipos (Q)" name="discounts" value={form.discounts} onChange={handleChange} />
        </Section>

        <div>
          <label htmlFor="notes" className="label">Notas</label>
          <textarea id="notes" name="notes" rows={3} className="input" value={form.notes} onChange={handleChange} maxLength={2000} placeholder="Observaciones del viaje..." />
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-slate-200">
          <div>
            {mode === 'edit' && canDelete && (
              <button type="button" onClick={handleDelete} disabled={deleting || loading} className="btn-secondary text-red-700 w-full sm:w-auto">
                <Trash2 size={16} aria-hidden="true" />
                {deleting ? 'Eliminando...' : 'Eliminar viaje'}
              </button>
            )}
          </div>
          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <Link href="/viajes" className="btn-secondary">Cancelar</Link>
            <button type="submit" disabled={loading || deleting} className="btn-primary">
              <Save size={16} aria-hidden="true" />
              {loading ? 'Guardando...' : mode === 'create' ? 'Crear viaje' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </div>

      <aside aria-label="Resumen de rentabilidad" className="card p-6 w-full xl:w-80 xl:sticky xl:top-8 flex flex-col gap-4">
        <h3 className="font-semibold text-slate-800">Resumen del viaje</h3>
        <dl className="flex flex-col gap-2 text-sm">
          <SummaryRow label="Ingreso bruto" value={formatCurrency(metrics.ingresoBruto)} />
          <SummaryRow label="Gasto total" value={formatCurrency(metrics.gastoTotal)} />
          <SummaryRow label="Pago neto al piloto" value={formatCurrency(driverPayment)} />
          <SummaryRow label="Ganancia por km" value={formatCurrency(profitPerKm)} />
        </dl>
        <div
          className={cn(
            'rounded-lg px-4 py-3',
            metrics.isProfit ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
          )}
        >
          <p className="text-xs font-medium uppercase tracking-wide">Ganancia neta</p>
          <p className="text-2xl font-bold">{formatCurrency(metrics.gananciaNeta)}</p>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Ingreso bruto = Total a facturar + Combustible. Gasto = Tarifa piloto + Viáticos + Bonos + Combustible.
        </p>
      </aside>
    </form>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-semibold text-slate-800 mb-3">{title}</legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>
    </fieldset>
  )
}

function Field({
  label,
  name,
  required,
  className,
  children,
}: {
  label: string
  name: string
  required?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {required && <span className="text-red-600" aria-hidden="true"> *</span>}
      </label>
      {children}
    </div>
  )
}

function NumberField({
  label,
  name,
  value,
  onChange,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <Field label={label} name={name}>
      <input id={name} type="number" inputMode="decimal" step="0.01" min={0} name={name} className="input" value={value} onChange={onChange} placeholder="0.00" />
    </Field>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  )
}
