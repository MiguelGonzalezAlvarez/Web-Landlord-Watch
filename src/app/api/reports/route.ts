import { NextResponse } from "next/server"

interface Report {
  id: string
  userId?: string
  address: string
  city: string
  province: string
  country: string
  latitude: number
  longitude: number
  description?: string
  evidenceUrl?: string
  status: string
  adminNotes?: string
  createdAt: string
  updatedAt: string
}

const STORAGE_KEY = "landlord_reports"

function getReports(): Report[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

function saveReports(reports: Report[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports))
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const city = searchParams.get("city")
  const limit = parseInt(searchParams.get("limit") || "50")

  let reports = getReports()

  if (status) {
    reports = reports.filter(r => r.status === status)
  }
  if (city) {
    reports = reports.filter(r => r.city.toLowerCase().includes(city.toLowerCase()))
  }

  reports = reports.slice(0, limit)

  return NextResponse.json({
    reports,
    total: reports.length,
    stats: {
      total: getReports().length,
      pending: getReports().filter(r => r.status === "pending").length,
      approved: getReports().filter(r => r.status === "approved").length,
      rejected: getReports().filter(r => r.status === "rejected").length,
    },
  })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { address, city, province, latitude, longitude, description, evidenceUrl, userId } = body

    if (!address || !city || !province || !latitude || !longitude) {
      return NextResponse.json(
        { error: "Faltan campos requeridos" },
        { status: 400 }
      )
    }

    const country = ["lisboa", "porto", "braga", "faro", "coimbra"].some(c =>
      province.toLowerCase().includes(c)
    ) ? "PT" : "ES"

    const report: Report = {
      id: `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId,
      address,
      city,
      province,
      country,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description,
      evidenceUrl,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const reports = getReports()
    reports.unshift(report)
    saveReports(reports)

    return NextResponse.json({ report, message: "Reporte creado exitosamente" })
  } catch {
    return NextResponse.json(
      { error: "Error al crear el reporte" },
      { status: 500 }
    )
  }
}
