import { prisma } from '@/lib/prisma'

export async function getTripFormOptions() {
  const [drivers, trucks] = await Promise.all([
    prisma.driver.findMany({ where: { active: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.truck.findMany({ where: { active: true }, orderBy: { plate: 'asc' }, select: { id: true, plate: true } }),
  ])
  return {
    drivers: drivers.map((d) => ({ id: d.id, label: d.name })),
    trucks: trucks.map((t) => ({ id: t.id, label: t.plate })),
  }
}
