import { z } from 'zod'

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (AAAA-MM-DD)')

const money = z.coerce.number().finite().min(0, 'No puede ser negativo').max(10_000_000)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null))

export const tripInputSchema = z.object({
  workOrder: z.string().trim().min(1, 'La OT es obligatoria').max(50),
  tripDate: dateString,
  paymentDate: z
    .union([dateString, z.literal(''), z.null()])
    .optional()
    .transform((v) => (v ? v : null)),
  weekNumber: z.coerce.number().int().min(1).max(53).nullable().optional(),
  container: z.string().trim().min(1, 'El contenedor es obligatorio').max(30),
  containerType: optionalText(30),
  origin: z.string().trim().min(1, 'El origen es obligatorio').max(100),
  destination: z.string().trim().min(1, 'El destino es obligatorio').max(100),
  segment: optionalText(100),
  km: money,
  fuelGallons: money,
  fuelCost: money,
  perDiem: money,
  status: z.enum(['PENDIENTE', 'EN_TRANSITO', 'TERMINADO', 'FACTURADO', 'CANCELADO']),
  subtotal: money,
  totalToInvoice: money,
  invoiceNumber: optionalText(50),
  pilotRate: money,
  bonus: money,
  discounts: money,
  notes: optionalText(2000),
  driverId: optionalText(50),
  truckId: optionalText(50),
})

export type TripInput = z.infer<typeof tripInputSchema>

export function toDate(value: string) {
  return new Date(`${value}T00:00:00.000Z`)
}

export function tripInputToData(input: TripInput) {
  return {
    ...input,
    weekNumber: input.weekNumber ?? null,
    tripDate: toDate(input.tripDate),
    paymentDate: input.paymentDate ? toDate(input.paymentDate) : null,
  }
}
