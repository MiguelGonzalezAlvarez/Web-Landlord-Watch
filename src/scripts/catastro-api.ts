import fetch from 'node-fetch'

const CATASTRO_WSICE_BASE = 'https://www.catastro.hacienda.gob.es'
const CATASTRO_MUNICI_URL = `${CATASTRO_WSICE_BASE}/wsice/municipio`

export interface CatastroMunicipio {
  ine: string
  name: string
  cp: string
}

export interface CatastroRC {
  refcat: string
  idparcela: string
  idbi: string
  ldt: string
  dir: {
    tv: string
    nv: string
    pc1: string
    pc2: string
    es: string
    pt: string
    pu: string
    dc: string
    cm: string
  }
  loine: string
  coordenadas?: {
    geojson: string
  }
}

export class CatastroAPI {
  private headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  }

  async getMunicipios(provincia: string): Promise<CatastroMunicipio[]> {
    try {
      const response = await fetch(
        `${CATASTRO_MUNICI_URL}?provincia=${encodeURIComponent(provincia)}`,
        { headers: this.headers }
      )
      
      if (!response.ok) {
        throw new Error(`Catastro API error: ${response.status}`)
      }
      
      return await response.json() as CatastroMunicipio[]
    } catch (error) {
      console.error('Error fetching municipios:', error)
      return []
    }
  }

  async getRCByCoordinates(
    lat: number,
    lon: number,
    coordsType: 'G' | 'UTM' = 'G'
  ): Promise<CatastroRC | null> {
    try {
      const response = await fetch(
        `${CATASTRO_WSICE_BASE}/wsice/rc`,
        {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify({
            lat,
            lon,
            coordsType,
          }),
        }
      )
      
      if (!response.ok) {
        throw new Error(`Catastro RC API error: ${response.status}`)
      }
      
      return await response.json() as CatastroRC
    } catch (error) {
      console.error('Error fetching RC:', error)
      return null
    }
  }

  async getRCByPC(
    refcat: string
  ): Promise<CatastroRC | null> {
    try {
      const response = await fetch(
        `${CATASTRO_WSICE_BASE}/wsice/rc`,
        {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify({
            refcat,
          }),
        }
      )
      
      if (!response.ok) {
        throw new Error(`Catastro RC API error: ${response.status}`)
      }
      
      return await response.json() as CatastroRC
    } catch (error) {
      console.error('Error fetching RC by refcat:', error)
      return null
    }
  }
}

export const catastroAPI = new CatastroAPI()
