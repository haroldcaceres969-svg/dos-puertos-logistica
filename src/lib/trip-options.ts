import { prisma } from './prisma'
import type { SelectOption } from '@/components/TripForm'

export async function getTripFormOptions(): Promise<{
  drivers: SelectOption[]
  trucks: SelectOption[]
}> {
  const [drivers, trucks] = await Promise.all([
    prisma.driver.findMany({ orderBy: { name: 'asc' } }),
    prisma.truck.findMany({ orderBy: { plate: 'asc' } }),
  ])

  return {
    drivers: drivers.map((d) => ({
      id: d.id,
      label: d.active ? d.name : `${d.name} (inactivo)`,
    })),
    trucks: trucks.map((t) => ({
      id: t.id,
      label: t.active ? t.plate : `${t.plate} (inactiva)`,
      driverId: t.driverId,
    })),
  }
}
