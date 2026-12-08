'use server'

import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { Prisma, TripStatus } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export type TripFormState = {
  error?: string
  fieldErrors?: Record<string, string[] | undefined>
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : null))

const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} es obligatorio`).max(max)

const money = z.coerce
  .number({ invalid_type_error: 'Debe ser un número' })
  .min(0, 'No puede ser negativo')
  .max(100_000_000)
  .default(0)

const dateField = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida')
  .transform((v) => new Date(`${v}T12:00:00`))

const tripSchema = z.object({
  workOrder: requiredText('La OT', 50),
  tripDate: dateField,
  paymentDate: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .pipe(dateField.optional())
    .transform((v) => v ?? null),
  weekNumber: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .pipe(z.number().int().min(1).max(53).nullable()),
  container: requiredText('El contenedor', 30),
  containerType: optionalText(50),
  origin: requiredText('El origen', 100),
  destination: requiredText('El destino', 100),
  segment: optionalText(200),
  km: money,
  fuelGallons: money,
  fuelCost: money,
  pilotRate: money,
  perDiem: money,
  bonus: money,
  discounts: money,
  subtotal: money,
  totalToInvoice: money,
  invoiceNumber: optionalText(50),
  status: z.nativeEnum(TripStatus),
  driverId: optionalText(50),
  truckId: optionalText(50),
  notes: optionalText(2000),
})

const FIELDS = Object.keys(tripSchema.shape) as (keyof typeof tripSchema.shape)[]

async function requireSession() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  return session
}

async function parseTrip(formData: FormData) {
  const raw: Record<string, string> = {}
  for (const key of FIELDS) {
    const value = formData.get(key)
    if (typeof value === 'string') raw[key] = value
  }
  const parsed = tripSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: { error: 'Revisa los campos marcados.', fieldErrors: parsed.error.flatten().fieldErrors } }
  }

  const data = parsed.data
  const [driver, truck] = await Promise.all([
    data.driverId ? prisma.driver.findUnique({ where: { id: data.driverId }, select: { id: true } }) : null,
    data.truckId ? prisma.truck.findUnique({ where: { id: data.truckId }, select: { id: true } }) : null,
  ])
  if (data.driverId && !driver) return { error: { fieldErrors: { driverId: ['Conductor no encontrado'] } } }
  if (data.truckId && !truck) return { error: { fieldErrors: { truckId: ['Camión no encontrado'] } } }

  return { data }
}

function handleDbError(err: unknown): TripFormState {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    return { fieldErrors: { workOrder: ['Ya existe un viaje con esta OT'] } }
  }
  console.error('Trip save failed:', err)
  return { error: 'No se pudo guardar el viaje. Intenta de nuevo.' }
}

export async function createTrip(_prev: TripFormState, formData: FormData): Promise<TripFormState> {
  await requireSession()
  const result = await parseTrip(formData)
  if (result.error) return result.error

  try {
    await prisma.trip.create({ data: result.data })
  } catch (err) {
    return handleDbError(err)
  }

  revalidatePath('/viajes')
  revalidatePath('/dashboard')
  redirect('/viajes')
}

export async function updateTrip(
  id: string,
  _prev: TripFormState,
  formData: FormData,
): Promise<TripFormState> {
  await requireSession()
  const existing = await prisma.trip.findUnique({ where: { id }, select: { id: true } })
  if (!existing) return { error: 'El viaje ya no existe.' }

  const result = await parseTrip(formData)
  if (result.error) return result.error

  try {
    await prisma.trip.update({ where: { id }, data: result.data })
  } catch (err) {
    return handleDbError(err)
  }

  revalidatePath('/viajes')
  revalidatePath(`/viajes/${id}`)
  revalidatePath('/dashboard')
  redirect('/viajes')
}
