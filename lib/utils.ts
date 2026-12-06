import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null || isNaN(value)) return 'Q 0.00'
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
    minimumFractionDigits: 2,
  }).format(value)
}

export function formatNumber(value: number | null | undefined, decimals = 0): string {
  if (value == null || isNaN(value)) return '0'
  return new Intl.NumberFormat('es-GT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '—'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('es-GT', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

// Calculations for Module 3
export function calcNetProfit(trip: {
  totalToInvoice: number
  fuelCost: number
  pilotRate: number
  perDiem: number
  bonus: number
}) {
  const ingresoBruto = (trip.totalToInvoice || 0) + (trip.fuelCost || 0)
  const gastoTotal =
    (trip.pilotRate || 0) + (trip.perDiem || 0) + (trip.bonus || 0) + (trip.fuelCost || 0)
  const gananciaNeta = ingresoBruto - gastoTotal
  return {
    ingresoBruto,
    gastoTotal,
    gananciaNeta,
    isProfit: gananciaNeta > 0,
  }
}

export function calcEfficiency(trip: {
  totalToInvoice: number
  fuelCost: number
  pilotRate: number
  perDiem: number
  bonus: number
  km: number
}) {
  const { ingresoBruto, gastoTotal, gananciaNeta } = calcNetProfit(trip)
  const km = trip.km || 1
  return {
    cobroPorKm: ingresoBruto / km,
    costoPorKm: gastoTotal / km,
    gananciaPorKm: gananciaNeta / km,
  }
}
