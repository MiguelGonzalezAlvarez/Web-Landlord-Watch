export interface PortugalProperty {
  id: string
  tipo: 'residencial' | 'comercial' | 'terreno'
  freguesia: string
  municipio: string
  distrito: string
  preco: number
  data: string
  coordenadas?: {
    lat: number
    lon: number
  }
}

const DADOS_GOV_BASE = 'https://dados.gov.pt/api'

export class PortugalOpenDataAPI {
  async getRecentSales(
    year?: number,
    district?: string
  ): Promise<PortugalProperty[]> {
    const results: PortugalProperty[] = []
    
    try {
      const url = `${DADOS_GOV_BASE}/3/action/datastore_search`
      const params: Record<string, string> = {
        resource_id: '6c2c4815-9880-4b22-8965-bafc5a54e3b4',
        limit: '1000',
      }
      
      if (year) {
        params.q = String(year)
      }
      
      const queryString = new URLSearchParams(params).toString()
      const response = await fetch(`${url}?${queryString}`, {
        headers: {
          'Accept': 'application/json',
        },
      })
      
      if (!response.ok) {
        console.error(`Portugal Open Data API error: ${response.status}`)
        return results
      }
      
      const data = await response.json()
      
      if (data.result?.records) {
        for (const record of data.result.records) {
          const property: PortugalProperty = {
            id: record.id || record._id,
            tipo: mapPropertyTypePT(record.tipo_imovel || record.tipologia),
            freguesia: record.freguesia,
            municipio: record.municipio,
            distrito: record.distrito,
            preco: parseFloat(record.preco || record.valor),
            data: record.data || record.data_transacao,
          }
          
          if (record.lat && record.lon) {
            property.coordenadas = {
              lat: parseFloat(record.lat),
              lon: parseFloat(record.lon),
            }
          }
          
          if (district && property.distrito?.toLowerCase() === district.toLowerCase()) {
            results.push(property)
          } else if (!district) {
            results.push(property)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching Portugal data:', error)
    }
    
    return results
  }

  async getDistricts(): Promise<string[]> {
    try {
      const response = await fetch(
        `${DADOS_GOV_BASE}/1/action/organization_list`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )
      
      if (!response.ok) {
        return []
      }
      
      const data = await response.json()
      return data.results?.map((r: { name: string }) => r.name) || []
    } catch (error) {
      console.error('Error fetching districts:', error)
      return []
    }
  }

  async searchByMunicipality(municipality: string): Promise<PortugalProperty[]> {
    const results: PortugalProperty[] = []
    
    try {
      const response = await fetch(
        `${DADOS_GOV_BASE}/3/action/datastore_search?q=${encodeURIComponent(municipality)}&resource_id=6c2c4815-9880-4b22-8965-bafc5a54e3b4`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )
      
      if (!response.ok) {
        console.error(`Portugal Open Data API error: ${response.status}`)
        return results
      }
      
      const data = await response.json()
      
      if (data.result?.records) {
        for (const record of data.result.records) {
          results.push({
            id: record.id || record._id,
            tipo: mapPropertyTypePT(record.tipo_imovel || record.tipologia),
            freguesia: record.freguesia,
            municipio: record.municipio,
            distrito: record.distrito,
            preco: parseFloat(record.preco || record.valor),
            data: record.data || record.data_transacao,
            coordenadas: record.lat && record.lon ? {
              lat: parseFloat(record.lat),
              lon: parseFloat(record.lon),
            } : undefined,
          })
        }
      }
    } catch (error) {
      console.error('Error searching Portugal data:', error)
    }
    
    return results
  }
}

function mapPropertyTypePT(tipo: string | undefined): 'residencial' | 'comercial' | 'terreno' {
  if (!tipo) return 'residencial'
  
  const tipoLower = tipo.toLowerCase()
  
  if (tipoLower.includes('t1') || tipoLower.includes('t2') || 
      tipoLower.includes('t3') || tipoLower.includes('t4') ||
      tipoLower.includes('apartamento') || tipoLower.includes('vivienda')) {
    return 'residencial'
  }
  
  if (tipoLower.includes('loja') || tipoLower.includes('comercial') ||
      tipoLower.includes('escritório') || tipoLower.includes('oficina')) {
    return 'comercial'
  }
  
  if (tipoLower.includes('terreno') || tipoLower.includes('parcela')) {
    return 'terreno'
  }
  
  return 'residencial'
}

export const portugalAPI = new PortugalOpenDataAPI()
