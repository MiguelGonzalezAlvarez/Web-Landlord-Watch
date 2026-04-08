import { NextResponse } from "next/server"

const CATASTRO_WFS_URL = "https://www.sedecatastro.gob.es/BCYC_LayerCatalog/BCYC_URB_VIVIENDA_EESS/wfs"

interface CatastroWFSResponse {
  type: string
  features?: Array<{
    type: string
    geometry: {
      type: string
      coordinates: number[] | number[][]
    }
    properties: Record<string, unknown>
  }>
  totalFeatures?: number
  numberMatched?: number
  numberReturned?: number
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")
  const bbox = searchParams.get("bbox")
  const municipality = searchParams.get("municipality")
  const province = searchParams.get("province")
  const refcat = searchParams.get("refcat")

  try {
    const wfsParams: Record<string, string> = {
      service: "WFS",
      version: "2.0.0",
      request: "GetFeature",
      typeNames: "BCYC_URB_VIVIENDA_EESS:urb_vivienda",
      outputFormat: "application/json",
      srsName: "EPSG:4326",
    }

    if (lat && lon) {
      const buffer = 0.001
      wfsParams.bbox = `${parseFloat(lon) - buffer},${parseFloat(lat) - buffer},${parseFloat(lon) + buffer},${parseFloat(lat) + buffer},EPSG:4326`
    } else if (bbox) {
      wfsParams.bbox = `${bbox},EPSG:4326`
    } else if (refcat) {
      wfsParams.cqlFilter = `refcat='${refcat}'`
    } else if (municipality && province) {
      const muni = municipality.toUpperCase().replace(/ /g, "%20")
      const prov = province.toUpperCase().replace(/ /g, "%20")
      wfsParams.cqlFilter = `mun_ine LIKE '%${muni}%' AND prov_ine LIKE '%${prov}%'`
    }

    const url = new URL(CATASTRO_WFS_URL)
    Object.entries(wfsParams).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    })

    if (!response.ok) {
      console.error("Catastro WFS error:", response.status, await response.text())
      return NextResponse.json(
        { error: "Error connecting to Catastro WFS", details: response.statusText },
        { status: response.status }
      )
    }

    const data: CatastroWFSResponse = await response.json()

    const features = (data.features || []).map((f) => {
      const stlrc = f.properties?.stlrc as Record<string, unknown> | undefined
      return {
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: Array.isArray(f.geometry.coordinates[0])
            ? [(f.geometry.coordinates as number[][])[0][0], (f.geometry.coordinates as number[][])[0][1]]
            : f.geometry.coordinates,
        },
        properties: {
          refcat: f.properties?.refcat || f.properties?.["urb_vivienda.refcat"],
          address: formatAddress(f.properties),
          city: extractCity(f.properties),
          province: extractProvince(f.properties),
          municipality: extractMunicipality(f.properties),
          propertyType: mapPropertyType(f.properties),
          surfaceArea: stlrc?.stlsup || f.properties?.["sup terre"],
          floors: stlrc?.stlnpdr || f.properties?.numei,
          buildYear: stlrc?.anioant || f.properties?.anioant,
          uso: stlrc?.stluso || f.properties?.uso,
          conservation: stlrc?.stlcons || f.properties?.cons,
        },
      }
    })

    return NextResponse.json({
      type: "FeatureCollection",
      features,
      metadata: {
        source: "Catastro WSICE",
        url: CATASTRO_WFS_URL,
        totalFeatures: data.numberMatched || features.length,
        returnedFeatures: data.numberReturned || features.length,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Catastro API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch from Catastro", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}

function formatAddress(props: Record<string, unknown>): string {
  const parts = []
  
  if (props.tv) parts.push(props.tv)
  if (props.nv) parts.push(props.nv)
  if (props.pc1 && props.pc2) parts.push(`${props.pc1}-${props.pc2}`)
  else if (props.pc1) parts.push(String(props.pc1))
  
  return parts.filter(Boolean).join(" ") || "Dirección no disponible"
}

function extractCity(props: Record<string, unknown>): string {
  const muni = props.mun_ine || props.municipio || props.loine
  if (typeof muni === "string") {
    const parts = muni.split(",")
    return parts[parts.length - 1]?.trim() || "Unknown"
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
    return parts.length > 2 ? parts[parts.length - 3]?.trim() || extractCity(props) : extractCity(props)
  }
  return "Unknown"
}

function mapPropertyType(props: Record<string, unknown>): string {
  const uso = props.uso || props.stluso || ""
  if (typeof uso === "string") {
    if (uso.includes("RESIDENTIAL") || uso.includes("VIVIENDA")) return "RESIDENTIAL"
    if (uso.includes("COMMERCIAL") || uso.includes("COMERCIAL")) return "COMMERCIAL"
    if (uso.includes("INDUSTRIAL") || uso.includes("INDUSTRIAL")) return "INDUSTRIAL"
    if (uso.includes("OFFICE") || uso.includes("OFICINA")) return "COMMERCIAL"
  }
  return "RESIDENTIAL"
}
