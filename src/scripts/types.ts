export interface CatastroProperty {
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
  coordinate: [number, number]
}

export interface INEPriceIndex {
  fecha: string
  valor: number
  comunidad: string
  tipo: 'general' | 'nueva' | 'usada'
}

export interface PortugalOpenData {
  id: string
  tipo: string
  freguesia: string
  municipio: string
  distrito: string
  price: number
  date: string
  lat?: number
  lon?: number
}

export interface ETLError {
  source: string
  message: string
  timestamp: Date
}

export interface ETLResult {
  success: boolean
  recordsProcessed: number
  recordsImported: number
  errors: ETLError[]
  duration: number
}
