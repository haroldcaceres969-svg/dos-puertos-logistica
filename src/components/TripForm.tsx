'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Loader2, Save } from 'lucide-react'
import { calcNetProfit, cn, formatCurrency } from '@/lib/utils'
import type { TripFormState } from '@/app/viajes/actions'

export type TripFormValues = {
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
  pilotRate: string
  perDiem: string
  bonus: string
  discounts: string
  subtotal: string
  totalToInvoice: string
  invoiceNumber: string
  status: string
  driverId: string
  truckId: string
  notes: string
}

export const emptyTripValues: TripFormValues = {
  workOrder: '',
  tripDate: new Date().toISOString().slice(0, 10),
  paymentDate: '',
  weekNumber: '',
  container: '',
  containerType: '',
  origin: '',
  destination: '',
  segment: '',
  km: '0',
  fuelGallons: '0',
  fuelCost: '0',
  pilotRate: '0',
  perDiem: '0',
  bonus: '0',
  discounts: '0',
  subtotal: '0',
  totalToInvoice: '0',
  invoiceNumber: '',
  status: 'PENDIENTE',
  driverId: '',
  truckId: '',
  notes: '',
}

const STATUS_OPTIONS = [
  { value: 'PENDIENTE', label: 'Pendiente' },
  { value: 'EN_TRANSITO', label: 'En tránsito' },
  { value: 'TERMINADO', label: 'Terminado' },
  { value: 'FACTURADO', label: 'Facturado' },
  { value: 'CANCELADO', label: 'Cancelado' },
]

const CONTAINER_TYPES = ['20 STD', '40 STD', '40 HC', '40 refer', '20 refer', 'Plataforma']

type Option = { id: string; label: string }

type Props = {
  action: (state: TripFormState, formData: FormData) => Promise<TripFormState>
  initialValues: TripFormValues
  drivers: Option[]
  trucks: Option[]
  submitLabel: string
}

export default function TripForm({ action, initialValues, drivers, trucks, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {})
  const [values, setValues] = useState(initialValues)

  const set = (name: keyof TripFormValues) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setValues((v) => ({ ...v, [name]: e.target.value }))

  const num = (v: string) => Number(v) || 0
  const { ingresoBruto, gastoTotal, gananciaNeta, isProfit } = calcNetProfit({
    totalToInvoice: num(values.totalToInvoice),
    fuelCost: num(values.fuelCost),
    pilotRate: num(values.pilotRate),
    perDiem: num(values.perDiem),
    bonus: num(values.bonus),
  })
  const pagoPiloto = num(values.pilotRate) + num(values.perDiem) + num(values.bonus) - num(values.discounts)
  const km = num(values.km)

  const errors = state.fieldErrors ?? {}
  const field = (name: keyof TripFormValues, label: string, opts: FieldOpts = {}) => (
    <Field
      name={name}
      label={label}
      value={values[name]}
      onChange={set(name)}
      error={errors[name]?.[0]}
      {...opts}
    />
  )

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state.error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Section title="Identificación">
            {field('workOrder', 'Orden de Trabajo (OT)', { required: true, placeholder: 'OT-0001' })}
            <SelectField
              name="status"
              label="Estado"
              value={values.status}
              onChange={set('status')}
              error={errors.status?.[0]}
              options={STATUS_OPTIONS.map((o) => ({ id: o.value, label: o.label }))}
            />
            {field('tripDate', 'Fecha de viaje', { type: 'date', required: true })}
            {field('paymentDate', 'Fecha de pago', { type: 'date' })}
            {field('weekNumber', 'Semana (WK)', { type: 'number', min: 1, max: 53, step: 1 })}
          </Section>

          <Section title="Contenedor y ruta">
            {field('container', 'Contenedor', { required: true, placeholder: 'MSCU1234567' })}
            {field('containerType', 'Tipo de contenedor', { list: 'container-types', placeholder: '40 HC' })}
            {field('origin', 'Origen', { required: true })}
            {field('destination', 'Destino', { required: true })}
            {field('segment', 'Tramo / segmento', { className: 'sm:col-span-2' })}
            {field('km', 'Kilómetros', { type: 'number', min: 0, step: 'any' })}
            <datalist id="container-types">
              {CONTAINER_TYPES.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </Section>

          <Section title="Asignación">
            <SelectField
              name="driverId"
              label="Conductor"
              value={values.driverId}
              onChange={set('driverId')}
              error={errors.driverId?.[0]}
              options={drivers}
              placeholder="Sin asignar"
            />
            <SelectField
              name="truckId"
              label="Camión"
              value={values.truckId}
              onChange={set('truckId')}
              error={errors.truckId?.[0]}
              options={trucks}
              placeholder="Sin asignar"
            />
          </Section>

          <Section title="Combustible">
            {field('fuelGallons', 'Galones', { type: 'number', min: 0, step: 'any' })}
            {field('fuelCost', 'Costo combustible (Q)', { type: 'number', min: 0, step: '0.01' })}
          </Section>

          <Section title="Pago al piloto">
            {field('pilotRate', 'Tarifa piloto (Q)', { type: 'number', min: 0, step: '0.01' })}
            {field('perDiem', 'Viáticos (Q)', { type: 'number', min: 0, step: '0.01' })}
            {field('bonus', 'Otros / bonos (Q)', { type: 'number', min: 0, step: '0.01' })}
            {field('discounts', 'Descuentos / anticipos (Q)', { type: 'number', min: 0, step: '0.01' })}
          </Section>

          <Section title="Facturación">
            {field('subtotal', 'Subtotal (Q)', { type: 'number', min: 0, step: '0.01' })}
            {field('totalToInvoice', 'Total a facturar (Q)', { type: 'number', min: 0, step: '0.01' })}
            {field('invoiceNumber', 'No. de factura')}
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="label">
                Notas
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={values.notes}
                onChange={set('notes')}
                className="input"
              />
            </div>
          </Section>
        </div>

        <aside className="xl:sticky xl:top-8 xl:self-start">
          <div className="card flex flex-col gap-4 p-5">
            <h2 className="text-sm font-semibold text-slate-700">Resumen del viaje</h2>
            <dl className="flex flex-col gap-2 text-sm">
              <SummaryRow label="Ingreso bruto" value={formatCurrency(ingresoBruto)} />
              <SummaryRow label="Gasto total" value={formatCurrency(gastoTotal)} />
              <SummaryRow label="Pago neto piloto" value={formatCurrency(pagoPiloto)} />
              <SummaryRow label="Q cobrados / km" value={km > 0 ? formatCurrency(ingresoBruto / km) : '—'} />
            </dl>
            <div
              className={cn(
                'flex items-center justify-between rounded-lg px-4 py-3',
                isProfit ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
              )}
            >
              <span className="text-sm font-medium">Ganancia neta</span>
              <span className="text-lg font-bold" aria-live="polite">
                {formatCurrency(gananciaNeta)}
              </span>
            </div>
            <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
              <button type="submit" className="btn-primary w-full" disabled={pending}>
                {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {pending ? 'Guardando...' : submitLabel}
              </button>
              <Link href="/viajes" className="btn-secondary w-full">
                Cancelar
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </form>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="card p-5">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-4 text-sm font-semibold text-slate-700" aria-hidden="true">
        {title}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

type FieldOpts = {
  type?: string
  required?: boolean
  placeholder?: string
  min?: number
  max?: number
  step?: number | string
  list?: string
  className?: string
}

function Field({
  name,
  label,
  value,
  onChange,
  error,
  className,
  ...rest
}: FieldOpts & {
  name: string
  label: string
  value: string
  onChange: React.ChangeEventHandler<HTMLInputElement>
  error?: string
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {rest.required && <span className="text-red-500"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn('input', error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20')}
        {...rest}
        type={rest.type ?? 'text'}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

function SelectField({
  name,
  label,
  value,
  onChange,
  error,
  options,
  placeholder,
}: {
  name: string
  label: string
  value: string
  onChange: React.ChangeEventHandler<HTMLSelectElement>
  error?: string
  options: Option[]
  placeholder?: string
}) {
  return (
    <div>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn('input bg-white', error && 'border-red-400')}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-900">{value}</dd>
    </div>
  )
}
