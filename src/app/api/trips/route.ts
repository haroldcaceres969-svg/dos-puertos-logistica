import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { Prisma } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { tripInputSchema, tripInputToData } from '@/lib/trip-schema'
import { validateRelations } from './relations'

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = tripInputSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos inválidos' },
      { status: 400 }
    )
  }

  const relationError = await validateRelations(parsed.data)
  if (relationError) {
    return NextResponse.json({ error: relationError }, { status: 400 })
  }

  try {
    const trip = await prisma.trip.create({ data: tripInputToData(parsed.data) })
    return NextResponse.json({ id: trip.id }, { status: 201 })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return NextResponse.json(
        { error: `Ya existe un viaje con la OT ${parsed.data.workOrder}` },
        { status: 409 }
      )
    }
    throw err
  }
}
