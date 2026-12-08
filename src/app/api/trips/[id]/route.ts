import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { Prisma } from '@prisma/client'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { tripInputSchema, tripInputToData } from '@/lib/trip-schema'
import { validateRelations } from '../relations'

type Context = { params: Promise<{ id: string }> }

export async function PUT(req: Request, { params }: Context) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const { id } = await params
  const existing = await prisma.trip.findUnique({ where: { id }, select: { id: true } })
  if (!existing) {
    return NextResponse.json({ error: 'Viaje no encontrado' }, { status: 404 })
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
    await prisma.trip.update({ where: { id }, data: tripInputToData(parsed.data) })
    return NextResponse.json({ id })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return NextResponse.json(
        { error: `Ya existe otro viaje con la OT ${parsed.data.workOrder}` },
        { status: 409 }
      )
    }
    throw err
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }
  if (session.user.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Solo un administrador puede eliminar viajes' },
      { status: 403 }
    )
  }

  const { id } = await params
  const result = await prisma.trip.deleteMany({ where: { id } })
  if (result.count === 0) {
    return NextResponse.json({ error: 'Viaje no encontrado' }, { status: 404 })
  }
  return NextResponse.json({ ok: true })
}
