import { NextResponse } from "next/server"
import { PropertyType, OwnershipType, Country } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/api-auth"

const CATASTRO_WFS_URL = "https://www.sedecatastro.gob.es/BCYC_LayerCatalog/BCYC_URB_VIVIENDA_EESS/wfs"

interface CatastroImportResult {
  success: boolean
  imported: number
  updated: number
  errors: string[]
  duration: number
}

export async function POST(request: Request) {
  const authResult = await requireAdmin()
  if (authResult instanceof NextResponse) {
    return authResult
  }

  const startTime = Date.now()
  const errors: string[] = []
  let imported = 0
  let updated = 0

  try {
    const body = await request.json()
    const { 
      province, 
      municipality, 
      bbox,
      limit = 100,
      markAsFund = false,
      fundName = null 
    } = body

    if (!province && !bbox && !municipality) {
      return NextResponse.json(
        { error: "Must provide province, municipality, or bbox" },
        { status: 400 }
      )
    }

    const wfsParams: Record<string, string> = {
      service: "WFS",
      version: "2.0.0",
      request: "GetFeature",
      typeNames: "BCYC_URB_VIVIENDA_EESS:urb_vivienda",
      outputFormat: "application/json",
      srsName: "EPSG:4326",
      count: String(Math.min(limit, 1000)),
    }

    if (bbox) {
      wfsParams.bbox = `${bbox},EPSG:4326`
    } else if (municipality && province) {
      const muni = municipality.toUpperCase().replace(/'/g, "''")
      const prov = province.toUpperCase().replace(/'/g, "''")
      wfsParams.cqlFilter = `mun_ine LIKE '%${muni}%' AND prov_ine LIKE '%${prov}%'`
    } else if (province) {
      const prov = province.toUpperCase().replace(/'/g, "''")
      wfsParams.cqlFilter = `prov_ine LIKE '%${prov}%'`
    }

    const url = new URL(CATASTRO_WFS_URL)
    Object.entries(wfsParams).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
    })

    if (!response.ok) {
      throw new Error(`Catastro WFS error: ${response.status}`)
    }

    const data = await response.json()
    const features = data.features || []

    for (const feature of features) {
      try {
        const props = feature.properties || {}
        const refcat = props.refcat || props["urb_vivienda.refcat"]

        if (!refcat) continue

        const coords = extractCoordinates(feature.geometry)
        if (!coords) continue

        const existing = await prisma.property.findUnique({
          where: { cadastralRef: refcat },
        })

        const propertyData = {
          cadastralRef: refcat,
          country: Country.ES,
          address: formatAddress(props),
          city: extractField(props, ["mun_ine", "municipio", "loine"]),
          province: extractProvince(props),
          municipality: extractMunicipality(props),
          latitude: coords[1],
          longitude: coords[0],
          propertyType: mapPropertyType(props) as PropertyType,
          surfaceArea: parseFloat(props.stlrc?.stlsup || props.sup_terre || "0") || null,
          ownershipType: (markAsFund ? OwnershipType.FUND : OwnershipType.UNKNOWN) as OwnershipType,
          fundName: markAsFund ? fundName : null,
          source: "Catastro WSICE",
        }

        if (existing) {
          await prisma.property.update({
            where: { id: existing.id },
            data: {
              ...propertyData,
              ownershipType: markAsFund ? OwnershipType.FUND : existing.ownershipType,
              fundName: markAsFund ? fundName : existing.fundName,
            },
          })
          updated++
        } else {
          await prisma.property.create({ data: propertyData })
          imported++
        }
      } catch (err) {
        errors.push(`Error processing property: ${err instanceof Error ? err.message : "Unknown"}`)
      }
    }

    const result: CatastroImportResult = {
      success: errors.length === 0,
      imported,
      updated,
      errors: errors.slice(0, 10),
      duration: Date.now() - startTime,
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("Catastro import error:", error)
    return NextResponse.json(
      { 
        success: false, 
        imported, 
        updated, 
        errors: [error instanceof Error ? error.message : "Unknown error"],
        duration: Date.now() - startTime,
      },
      { status: 500 }
    )
  }
}

function extractCoordinates(geometry: unknown): [number, number] | null {
  if (!geometry) return null

  const geom = geometry as { type: string; coordinates: unknown }

  if (geom.type === "Point" && Array.isArray(geom.coordinates)) {
    const coords = geom.coordinates as number[]
    return [coords[0], coords[1]]
  }

  if (geom.type === "Polygon" && Array.isArray(geom.coordinates)) {
    const ring = (geom.coordinates as number[][][])[0]
    if (ring && ring[0]) {
      return [ring[0][0], ring[0][1]]
    }
  }

  if (geom.type === "MultiPolygon" && Array.isArray(geom.coordinates)) {
    const ring = ((geom.coordinates as number[][][][])[0] || [])[0]
    if (ring && ring[0]) {
      return [ring[0][0], ring[0][1]]
    }
  }

  return null
}

function formatAddress(props: Record<string, unknown>): string {
  const parts = []
  if (props.tv) parts.push(props.tv)
  if (props.nv) parts.push(props.nv)
  if (props.pc1 && props.pc2) parts.push(`${props.pc1}-${props.pc2}`)
  else if (props.pc1) parts.push(String(props.pc1))
  return parts.filter(Boolean).join(" ") || "Dirección no disponible"
}

function extractField(props: Record<string, unknown>, fields: string[]): string {
  for (const field of fields) {
    const value = props[field]
    if (value) {
      const str = String(value)
      const parts = str.split(",")
      return parts[parts.length - 1]?.trim() || "Unknown"
    }
  }
  return "Unknown"
}

function extractProvince(props: Record<string, unknown>): string {
  const prov = props.prov_ine || props.provincia || props.loine
  if (typeof prov === "string") {
    const parts = prov.split(",")
    return parts.length > 1 ? parts[parts.length - 2]?.trim() || "Unknown" : "Unknown"
  }
  return "Unknown"
}

function extractMunicipality(props: Record<string, unknown>): string {
  const muni = props.mun_ine || props.municipio || props.loine
  if (typeof muni === "string") {
    const parts = muni.split(",")
    return parts.length > 2 ? parts[parts.length - 3]?.trim() || extractField(props, ["mun_ine", "municipio"]) : extractField(props, ["mun_ine", "municipio"])
  }
  return "Unknown"
}

function mapPropertyType(props: Record<string, unknown>): string {
  const stlrc = props.stlrc as Record<string, unknown> | undefined
  const uso = props.uso || props.stluso || stlrc?.stluso || ""
  if (typeof uso === "string") {
    if (uso.includes("RESIDENTIAL") || uso.includes("VIVIENDA") || uso === "V") return "RESIDENTIAL"
    if (uso.includes("COMMERCIAL") || uso.includes("COMERCIAL") || uso === "C") return "COMMERCIAL"
    if (uso.includes("INDUSTRIAL") || uso === "I") return "INDUSTRIAL"
    if (uso.includes("OFFICE") || uso.includes("OFICINA")) return "COMMERCIAL"
  }
  return "RESIDENTIAL"
}
