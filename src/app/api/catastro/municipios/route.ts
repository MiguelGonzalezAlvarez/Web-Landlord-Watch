import { NextResponse } from "next/server"

const CATASTRO_MUNICI_URL = "https://www.catastro.hacienda.gob.es/wsice/municipio"

interface CatastroMunicipio {
  ine: string
  name: string
  cp: string
  province: string
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const provincia = searchParams.get("provincia")

  if (!provincia) {
    return NextResponse.json(
      { error: "Provincia parameter is required" },
      { status: 400 }
    )
  }

  try {
    const url = new URL(CATASTRO_MUNICI_URL)
    url.searchParams.append("provincia", provincia)

    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 86400 },
    })

    if (!response.ok) {
      console.error("Catastro municipio error:", response.status)
      return NextResponse.json(
        { error: "Failed to fetch municipios", details: response.statusText },
        { status: response.status }
      )
    }

    let data = await response.json()
    
    if (!Array.isArray(data)) {
      data = data.municipios || data.results || []
    }

    const municipios: CatastroMunicipio[] = (data as Record<string, unknown>[]).map((m: Record<string, unknown>) => {
      const muni = m.municipio as Record<string, unknown> | undefined
      return {
        ine: String(m.ine || m.codine || muni?.ine || ""),
        name: String(m.name || m.nombre || muni?.nm || ""),
        cp: String(m.cp || m.codpos || muni?.cp || ""),
        province: provincia,
      }
    })

    return NextResponse.json({
      provincia,
      municipios,
      total: municipios.length,
      source: "Catastro WSICE",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Catastro municipios API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch municipios", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}
