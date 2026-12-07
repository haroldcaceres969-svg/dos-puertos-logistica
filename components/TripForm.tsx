'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type TripFormData = {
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
  pilotRate: string
  bonus: string
  discounts: string
  notes: string
}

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
  pilotRate: '500',
  bonus: '0',
  discounts: '0',
  notes: '',
}

type Props = {
  initialData?: Partial<TripFormData> & { id?: string }
  mode: 'create' | 'edit'
}

export default function TripForm({ initialData, mode }: Props) {
  const router = useRouter()
  const [form, setForm] = useState<TripFormData>({
    ...emptyForm,
    ...initialData,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const payload = {
      ...form,
      weekNumber: form.weekNumber ? Number(form.weekNumber) : null,
      km: Number(form.km) || 0,
      fuelGallons: Number(form.fuelGallons) || 0,
      fuelCost: Number(form.fuelCost) || 0,
      perDiem: Number(form.perDiem) || 0,
      subtotal: Number(form.subtotal) || 0,
      totalToInvoice: Number(form.totalToInvoice) || 0,
      pilotRate: Number(form.pilotRate) || 0,
      bonus: Number(form.bonus) || 0,
      discounts: Number(form.discounts) || 0,
    }

    try {
      const url = mode === 'create' ? '/api/trips' : `/api/trips/${initialData?.id}`
      const method = mode === 'create' ? 'POST' : 'PUT'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Error al guardar')
      }

      router.push('/viajes')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Error al guardar el viaje')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-6 max-w-4xl">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Datos del Viaje</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label">Orden de Trabajo (OT) *</label>
            <input name="workOrder" className="input" value={form.workOrder} onChange={handleChange} required placeholder="OT399445" />
          </div>
          <div>
            <label className="label">Fecha del Viaje *</label>
            <input type="date" name="tripDate" className="input" value={form.tripDate} onChange={handleChange} required />
          </div>
          <div>
            <label className="label">Fecha de Pago</label>
            <input type="date" name="paymentDate" className="input" value={form.paymentDate} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Semana (WK)</label>
            <input type="number" name="weekNumber" className="input" value={form.weekNumber} onChange={handleChange} placeholder="48" />
          </div>
          <div>
            <label className="label">Estado</label>
            <select name="status" className="input" value={form.status} onChange={handleChange}>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_TRANSITO">En Tránsito</option>
              <option value="TERMINADO">Terminado</option>
              <option value="FACTURADO">Facturado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Contenedor y Ruta</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label">Contenedor *</label>
            <input name="container" className="input" value={form.container} onChange={handleChange} required placeholder="TLLU8928234" />
          </div>
          <div>
            <label className="label">Tipo de Contenedor</label>
            <select name="containerType" className="input" value={form.containerType} onChange={handleChange}>
              <option value="40 HC">40 HC</option>
              <option value="40 refer">40 refer</option>
              <option value="20 HC">20 HC</option>
              <option value="40 Dry">40 Dry</option>
            </select>
          </div>
          <div>
            <label className="label">Origen</label>
            <input name="origin" className="input" value={form.origin} onChange={handleChange} placeholder="PB" />
          </div>
          <div>
            <label className="label">Destino *</label>
            <input name="destination" className="input" value={form.destination} onChange={handleChange} required placeholder="Siquinala" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Segmento</label>
            <input name="segment" className="input" value={form.segment} onChange={handleChange} placeholder="GT-STC-SQL-STC" />
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Kilómetros, Combustible y Facturación</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="label">KM Recorridos</label>
            <input type="number" step="0.01" name="km" className="input" value={form.km} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Galones Combustible</label>
            <input type="number" step="0.01" name="fuelGallons" className="input" value={form.fuelGallons} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Costo Combustible (Q)</label>
            <input type="number" step="0.01" name="fuelCost" className="input" value={form.fuelCost} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Total a Facturar (Q)</label>
            <input type="number" step="0.01" name="totalToInvoice" className="input" value={form.totalToInvoice} onChange={handleChange} />
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Pago al Piloto</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="label">Tarifa Piloto (Q)</label>
            <input type="number" step="0.01" name="pilotRate" className="input" value={form.pilotRate} onChange={handleChange} />
          </div>
          <div>
            <label className="label">Viáticos (Q)</label>
            <input type="number" step="0.01" name="perDiem" 
