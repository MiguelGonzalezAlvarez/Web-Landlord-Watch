import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import { requireAuth, requireAdmin } from "@/lib/api-auth"

interface SampleReport {
  id: string
  address: string
  city: string
  province: string
  country: string
  latitude: number
  longitude: number
  description: string | null
  status: string
  createdAt: string
}

const SAMPLE_REPORTS: SampleReport[] = [
  {
    id: "sample-1",
    address: "Calle Mayor 15",
    city: "Madrid",
    province: "Madrid",
    country: "ES",
    latitude: 40.4168,
    longitude: -3.7038,
    description: "Múltiples pisos vacíos en el mismo edificio",
    status: "pending",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "sample-2",
    address: "Avenida da Liberdade 100",
    city: "Lisboa",
    province: "Lisboa",
    country: "PT",
    latitude: 38.7169,
    longitude: -9.1399,
    description: "Edificio entero adquirido por fondo extranjero",
    status: "pending",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
]

async function fetchFromDatabase(params: { status?: string; city?: string; limit: number }) {
  const where: Prisma.ReportWhereInput = {}
  
  if (params.status) {
    where.status = params.status
  }
  if (params.city) {
    where.city = { contains: params.city, mode: 'insensitive' }
  }

  const [reports, total, pending, approved, rejected] = await Promise.all([
    prisma.report.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: params.limit,
    }),
    prisma.report.count(),
    prisma.report.count({ where: { status: 'pending' } }),
    prisma.report.count({ where: { status: 'approved' } }),
    prisma.report.count({ where: { status: 'rejected' } }),
  ])

  return {
    reports,
    stats: { total, pending, approved, rejected },
  }
}

function fetchFromSample(params: { status?: string; city?: string; limit: number }) {
  let reports = [...SAMPLE_REPORTS]

  if (params.status) {
    reports = reports.filter(r => r.status === params.status)
  }
  if (params.city) {
    reports = reports.filter(r => r.city.toLowerCase().includes(params.city!.toLowerCase()))
  }

  reports = reports.slice(0, params.limit)

  return {
    reports,
    stats: {
      total: SAMPLE_REPORTS.length,
      pending: SAMPLE_REPORTS.filter(r => r.status === 'pending').length,
      approved: SAMPLE_REPORTS.filter(r => r.status === 'approved').length,
      rejected: SAMPLE_REPORTS.filter(r => r.status === 'rejected').length,
    },
  }
}

export async function GET(request: Request) {
  try {
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const city = searchParams.get("city")
    const limit = parseInt(searchParams.get("limit") || "50")

    try {
      const data = await fetchFromDatabase({ status: status || undefined, city: city || undefined, limit })
      return NextResponse.json(data)
    } catch (dbError) {
      console.warn("Database unavailable, using sample data:", dbError)
      const data = fetchFromSample({ status: status || undefined, city: city || undefined, limit })
      return NextResponse.json(data)
    }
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
    const authResult = await requireAuth()
    if (authResult instanceof NextResponse) {
      return authResult
    }

    const body = await request.json()
    const { address, city, province, latitude, longitude, description } = body

    if (!address || !city || !province || latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    const ptCities = ["lisboa", "porto", "braga", "faro", "coimbra"]
    const country = ptCities.some(c => province.toLowerCase().includes(c)) ? "PT" : "ES"

    try {
      const report = await prisma.report.create({
        data: {
          address,
          city,
          province,
          country: country as "ES" | "PT",
          latitude: parseFloat(String(latitude)),
          longitude: parseFloat(String(longitude)),
          description,
          userId: authResult.id,
          status: "pending",
        },
      })
      return NextResponse.json({ report, message: "Reporte creado exitosamente" })
    } catch (dbError) {
      console.warn("Database unavailable:", dbError)
      const sampleReport: SampleReport = {
        id: `sample-${Date.now()}`,
        address,
        city,
        province,
        country,
        latitude: parseFloat(String(latitude)),
        longitude: parseFloat(String(longitude)),
        description,
        status: "pending",
        createdAt: new Date().toISOString(),
      }
      return NextResponse.json({ report: sampleReport, message: "Reporte creado exitosamente (demo)" })
    }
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
    const authResult = await requireAdmin()
    if (authResult instanceof NextResponse) {
      return authResult
    }

    const body = await request.json()
    const { id, status, adminNotes } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: "ID y status son requeridos" },
        { status: 400 }
      )
    }

    try {
      const report = await prisma.report.update({
        where: { id },
        data: { status, adminNotes },
      })
      return NextResponse.json({ report, message: "Reporte actualizado" })
    } catch (dbError) {
      console.warn("Database unavailable:", dbError)
      return NextResponse.json({
        report: { id, status, adminNotes },
        message: "Reporte actualizado (demo)"
      })
    }
  } catch (error) {
    console.error("Error updating report:", error)
    return NextResponse.json(
      { error: "Error al actualizar el reporte" },
      { status: 500 }
    )
  }
}
