import { PrismaClient, Role, TripStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || 'admin@dospurtos.com' },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || 'admin@dospurtos.com',
      name: 'Administrador',
      password: adminPassword,
      role: Role.ADMIN,
    },
  })
  console.log(`✅ Admin: ${admin.email}`)

  // Create operator user
  const opPassword = await bcrypt.hash('operador123', 10)
  const operator = await prisma.user.upsert({
    where: { email: 'operador@dospurtos.com' },
    update: {},
    create: {
      email: 'operador@dospurtos.com',
      name: 'Operador Logística',
      password: opPassword,
      role: Role.OPERATOR,
    },
  })
  console.log(`✅ Operator: ${operator.email}`)

  // Load seed data
  const dataPath = path.join(__dirname, 'seed-data.json')
  const raw = fs.readFileSync(dataPath, 'utf-8')
  const data = JSON.parse(raw)

  // Driver + Truck
  const driver = await prisma.driver.upsert({
    where: { id: 'driver-rene' },
    update: {
      name: data.driver.name,
      license: data.driver.license,
      phone: data.driver.phone,
    },
    create: {
      id: 'driver-rene',
      name: data.driver.name,
      license: data.driver.license,
      phone: data.driver.phone,
    },
  })

  const truck = await prisma.truck.upsert({
    where: { plate: data.driver.plate },
    update: { driverId: driver.id },
    create: {
      plate: data.driver.plate,
      driverId: driver.id,
    },
  })
  console.log(`✅ Driver: ${driver.name} | Truck: ${truck.plate}`)

  // Trips
  let created = 0
  for (const t of data.trips) {
    const statusMap: Record<string, TripStatus> = {
      TERMINADO: TripStatus.TERMINADO,
      EN_TRANSITO: TripStatus.EN_TRANSITO,
      PENDIENTE: TripStatus.PENDIENTE,
      FACTURADO: TripStatus.FACTURADO,
      CANCELADO: TripStatus.CANCELADO,
    }
    const status = statusMap[t.status] || TripStatus.TERMINADO

    await prisma.trip.upsert({
      where: { workOrder: t.workOrder },
      update: {
        paymentDate: t.paymentDate ? new Date(t.paymentDate) : null,
        weekNumber: t.weekNumber,
        tripDate: new Date(t.tripDate),
        container: t.container,
        containerType: t.containerType,
        origin: t.origin,
        destination: t.destination,
        segment: t.segment,
        km: t.km,
        fuelGallons: t.fuelGallons,
        fuelCost: t.fuelCost,
        perDiem: t.perDiem,
        status,
        subtotal: t.subtotal,
        totalToInvoice: t.totalToInvoice,
        notes: t.notes,
        pilotRate: t.pilotRate,
        bonus: t.bonus,
        discounts: t.discounts,
        driverId: driver.id,
        truckId: truck.id,
      },
      create: {
        paymentDate: t.paymentDate ? new Date(t.paymentDate) : null,
        weekNumber: t.weekNumber,
        workOrder: t.workOrder,
        tripDate: new Date(t.tripDate),
        container: t.container,
        containerType: t.containerType,
        origin: t.origin,
        destination: t.destination,
        segment: t.segment,
        km: t.km,
        fuelGallons: t.fuelGallons,
        fuelCost: t.fuelCost,
        perDiem: t.perDiem,
        status,
        subtotal: t.subtotal,
        totalToInvoice: t.totalToInvoice,
        notes: t.notes,
        pilotRate: t.pilotRate,
        bonus: t.bonus,
        discounts: t.discounts,
        driverId: driver.id,
        truckId: truck.id,
      },
    })
    created++
  }
  console.log(`✅ Trips seeded: ${created}`)

  // Sample advances (from notes in data)
  const existingAdvances = await prisma.advance.count()
  if (existingAdvances === 0) {
    await prisma.advance.createMany({
      data: [
        {
          driverId: driver.id,
          amount: 200,
          description: 'Adelanto Transferencia 03-11',
          applied: true,
          date: new Date('2026-11-03'),
        },
        {
          driverId: driver.id,
          amount: 250,
          description: 'Adelanto Transferencia 10-11',
          applied: true,
          date: new Date('2026-11-10'),
        },
        {
          driverId: driver.id,
          amount: 500,
          description: 'Adelanto Transferencia 24-11 (pendiente parcial)',
          applied: false,
          date: new Date('2026-11-24'),
        },
      ],
    })
    console.log('✅ Sample advances created')
  }

  console.log('🎉 Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
