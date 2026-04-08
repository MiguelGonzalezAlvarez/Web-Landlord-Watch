import { NextResponse } from "next/server"

const CATASTRO_WS_URL = "https://www.sedecatastro.gob.es/BCYC_LayerCatalog/BCYC_URB_VIVIENDA_EESS/wfs"

interface OpenDataSource {
  name: string
  country: string
  type: string
  url: string
  description: string
  lastFetch?: string
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const country = searchParams.get("country")
  const source = searchParams.get("source")
  const municipality = searchParams.get("municipality")
  const province = searchParams.get("province")

  const sources: OpenDataSource[] = [
    {
      name: "Catastro WSICE",
      country: "ES",
      type: "property",
      url: CATASTRO_WS_URL,
      description: "Web Services de Información Catastral Española - Datos de bienes inmuebles urbanos",
    },
    {
      name: "INE España",
      country: "ES",
      type: "demographic",
      url: "https://www.ine.es/",
      description: "Instituto Nacional de Estadística - Datos demográficos y de vivienda",
    },
    {
      name: "INE - Precio del alquiler",
      country: "ES",
      type: "rent",
      url: "https://www.ine.es/jaxiT3/Tabla.htm?t=10254",
      description: "Estadística de precio del alquiler por municipios",
    },
    {
      name: "Dados Abertos Portugal",
      country: "PT",
      type: "property",
      url: "https://dados.gov.pt/",
      description: "Portal de dados abertos de Portugal - Informação sobre imóveis e estatísticas",
    },
    {
      name: "INE Portugal - Estatísticas",
      country: "PT",
      type: "demographic",
      url: "https://www.ine.pt/",
      description: "Instituto Nacional de Estatística - Dados de habitação e demografia",
    },
    {
      name: "Fundo de Investimento Imobiliário",
      country: "PT",
      type: "fund",
      url: "https://www.cmvm.pt/",
      description: "Comissão do Mercado de Valores Mobiliários - Registos de fundos imobiliários",
    },
  ]

  let filteredSources = sources

  if (country) {
    filteredSources = filteredSources.filter(s => s.country === country.toUpperCase())
  }
  if (source) {
    filteredSources = filteredSources.filter(s => s.type === source)
  }

  if (municipality && province) {
    return NextResponse.json({
      message: "Integración con fuentes de datos abiertas",
      municipality,
      province,
      country,
      sources: filteredSources,
      integrationStatus: {
        catastro: {
          available: true,
          endpoint: CATASTRO_WS_URL,
          params: {
            service: "WFS",
            version: "2.0.0",
            request: "GetFeature",
            typeName: "BCYC_URB_VIVIENDA_EESS:urb_vivienda",
            outputFormat: "application/json",
          },
          example: `${CATASTRO_WS_URL}?service=WFS&version=2.0.0&request=GetFeature&typeName=BCYC_URB_VIVIENDA_EESS:urb_vivienda&outputFormat=application/json`,
        },
        ine: {
          available: true,
          rentalIndex: "https://www.ine.es/jaxiT3/Tabla.htm?t=10254",
          cadastralValue: "https://www.agenciatributaria.es/AEAT.internet/Catastro/sgc.htm",
        },
        dados_pt: {
          available: true,
          portal: "https://dados.gov.pt/",
          datasets: [
            "Preços de transação de imóveis",
            "Estatísticas de arrendamento",
            "Fundos de investimento imobiliário",
          ],
        },
      },
      notes: {
        es: "Los datos del Catastro requieren coordenadas o referencia catastral. INE proporciona índices de precios por municipio.",
        pt: "O Portal Dados Abertos fornece microdados sobre transações imobiliárias. CMVM regista fundos imobiliários.",
      },
    })
  }

  return NextResponse.json({
    sources: filteredSources,
    total: filteredSources.length,
    byCountry: {
      ES: filteredSources.filter(s => s.country === "ES").length,
      PT: filteredSources.filter(s => s.country === "PT").length,
    },
  })
}
