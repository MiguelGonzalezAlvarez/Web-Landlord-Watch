import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { Prisma } from "@prisma/client"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const city = searchParams.get("city")
    const limit = parseInt(searchParams.get("limit") || "50")

    const where: Prisma.ReportWhereInput = {}
    
    if (status) {
      where.status = status
    }
    if (city) {
      where.city = { contains: city, mode: 'insensitive' }
    }

    const [reports, total, pending, approved, rejected] = await Promise.all([
      prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.report.count(),
      prisma.report.count({ where: { status: 'pending' } }),
      prisma.report.count({ where: { status: 'approved' } }),
      prisma.report.count({ where: { status: 'rejected' } }),
    ])

    return NextResponse.json({
      reports,
      total: reports.length,
      stats: { total, pending, approved, rejected },
    })
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json(
      { error: "Error al obtener los reportes" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth()
    const body = await request.json()
    const { address, city, province, latitude, longitude, description, evidenceUrl } = body

    if (!address || !city || !province || latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    const ptCities = ["lisboa", "porto", "braga", "faro", "coimbra"]
    const country = ptCities.some(c => province.toLowerCase().includes(c)) ? "PT" : "ES"

    const report = await prisma.report.create({
      data: {
        address,
        city,
        province,
        country: country as "ES" | "PT",
        latitude: parseFloat(String(latitude)),
        longitude: parseFloat(String(longitude)),
        description,
        evidenceUrl,
        userId: (session?.user as { id?: string })?.id || null,
        status: "pending",
      },
    })

    return NextResponse.json({ report, message: "Reporte creado exitosamente" })
  } catch (error) {
    console.error("Error creating report:", error)
    return NextResponse.json(
      { error: "Error al crear el reporte" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth()
    const isAdmin = (session?.user as { role?: string })?.role === "admin"
    
    if (!isAdmin) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { id, status, adminNotes } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: "ID y status son requeridos" },
        { status: 400 }
      )
    }

    const report = await prisma.report.update({
      where: { id },
      data: {
        status,
        adminNotes,
      },
    })

    return NextResponse.json({ report, message: "Reporte actualizado" })
  } catch (error) {
    console.error("Error updating report:", error)
    return NextResponse.json(
      { error: "Error al actualizar el reporte" },
      { status: 500 }
    )
  }
}
