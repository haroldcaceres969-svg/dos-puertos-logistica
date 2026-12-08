import { prisma } from '@/lib/prisma'
import type { TripInput } from '@/lib/trip-schema'

export async function validateRelations(input: TripInput): Promise<string | null> {
  if (input.driverId) {
    const driver = await prisma.driver.findUnique({ where: { id: input.driverId } })
    if (!driver) return 'El piloto seleccionado no existe'
  }
  if (input.truckId) {
    const truck = await prisma.truck.findUnique({ where: { id: input.truckId } })
    if (!truck) return 'La unidad seleccionada no existe'
  }
  return null
}
