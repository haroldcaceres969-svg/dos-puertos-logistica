import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const driverId = searchParams.get('driverId')

  const trips = await prisma.trip.findMany({
    where: {
      ...(status ? { status: status as any } : {}),
      ...(driverId ? { driverId } : {}),
    },
    include: { driver: true, truck: true },
    orderBy: { tripDate: 'desc' },
  })

  return NextResponse.json(trips)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()

  try {
    const trip = await prisma.trip.create({
      data: {
        workOrder: body.workOrder,
        tripDate: new Date(body.tripDate),
        paymentDate: body.paymentDate ? new Date(body.paymentDate) : null,
        weekNumber: body.weekNumber ? Number(body.weekNumber) : null,
        container: body.container,
        containerType: body.containerType,
        origin: body.origin,
        destination: body.destination,
        segment: body.segment,
        km: Number(body.km) || 0,
        fuelGallons: Number(body.fuelGallons) || 0,
        fuelCost: Number(body.fuelCost) || 0,
        perDiem: Number(body.perDiem) || 0,
        status: body.status || 'PENDIENTE',
        subtotal: Number(body.subtotal) || 0,
        totalToInvoice: Number(body.totalToInvoice) || 0,
        pilotRate: Number(body.pilotRate) || 0,
        bonus: Number(body.bonus) || 0,
        discounts: Number(body.discounts) || 0,
        notes: body.notes,
        driverId: body.driverId || null,
        truckId: body.truckId || null,
      },
    })
    return NextResponse.json(trip, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }
}
