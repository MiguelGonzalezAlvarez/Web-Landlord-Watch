export interface INEDataPoint {
  fecha: string
  valor: number
  comunidad: string
  tipo: 'general' | 'nueva' | 'usada'
}

const INE_BASE_URL = 'https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA'

export class INEAPI {
  async getHousingPriceIndex(
    community?: string,
    startYear?: number,
    endYear?: number
  ): Promise<INEDataPoint[]> {
    const results: INEDataPoint[] = []
    
    try {
      const operations = [
        { id: 25171, name: 'IPV general' },
        { id: 25172, name: 'IPV vivienda nueva' },
        { id: 25173, name: 'IPV vivienda usada' },
      ]

      for (const op of operations) {
        let url = `${INE_BASE_URL}/${op.id}`
        
        if (startYear && endYear) {
          url += `?date=${startYear}0101:${endYear}1231`
        }
        
        const response = await fetch(url, {
          headers: {
            'Accept': 'application/json',
          },
        })
        
        if (!response.ok) {
          console.error(`INE API error for ${op.name}: ${response.status}`)
          continue
        }
        
        const data = await response.json()
        
        if (data.data) {
          for (const item of data.data) {
            const fecha = item.Fecha
            const year = parseInt(fecha.substring(0, 4))
            const month = parseInt(fecha.substring(4, 6))
            const date = new Date(year, month - 1)
            
            results.push({
              fecha: date.toISOString().split('T')[0],
              valor: parseFloat(item.Dato),
              comunidad: item.Nombre.replace(/^\d+\s*/, '').trim(),
              tipo: op.name.toLowerCase().includes('general') ? 'general' :
                    op.name.toLowerCase().includes('nueva') ? 'nueva' : 'usada',
            })
          }
        }
      }
    } catch (error) {
      console.error('Error fetching INE data:', error)
    }
    
    return results
  }

  async getRentPricesByMunicipality(municipalityCode: string): Promise<INEDataPoint[]> {
    const results: INEDataPoint[] = []
    
    try {
      const response = await fetch(
        `https://servicios.ine.es/wstempus/js/EN/DATOS_TABLA/3544?nultimos=12&imm=${municipalityCode}`,
        {
          headers: {
            'Accept': 'application/json',
          },
        }
      )
      
      if (!response.ok) {
        console.error(`INE API error: ${response.status}`)
        return results
      }
      
      const data = await response.json()
      
      if (data.data) {
        for (const item of data.data) {
          const fecha = item.Fecha
          const year = parseInt(fecha.substring(0, 4))
          const month = parseInt(fecha.substring(4, 6))
          const date = new Date(year, month - 1)
          
          results.push({
            fecha: date.toISOString().split('T')[0],
            valor: parseFloat(item.Dato),
            comunidad: item.Nombre.split(' - ')[1] || item.Nombre,
            tipo: 'general',
          })
        }
      }
    } catch (error) {
      console.error('Error fetching INE rent data:', error)
    }
    
    return results
  }
}

export const ineAPI = new INEAPI()
