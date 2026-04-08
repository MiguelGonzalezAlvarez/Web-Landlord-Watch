export interface ValidationError {
  field: string
  message: string
  severity: 'error' | 'warning'
}

export interface ValidationResult<T> {
  isValid: boolean
  data?: T
  errors: ValidationError[]
  cleaned: Partial<T>
}

export interface PropertyData {
  address?: string
  city?: string
  province?: string
  municipality?: string
  postalCode?: string
  latitude?: number
  longitude?: number
  cadastralRef?: string
  purchaseDate?: string
  purchasePrice?: number
  surfaceArea?: number
  currentRent?: number
  rentPerSqM?: number
}

export function validateProperty(data: Partial<PropertyData>): ValidationResult<PropertyData> {
  const errors: ValidationError[] = []
  const cleaned: Partial<PropertyData> = {}

  if (data.address !== undefined) {
    const address = data.address.trim()
    if (address.length < 5) {
      errors.push({
        field: 'address',
        message: 'La dirección es demasiado corta',
        severity: 'error',
      })
    } else {
      cleaned.address = address
    }
  }

  if (data.city !== undefined) {
    const city = data.city.trim()
    if (city.length < 2) {
      errors.push({
        field: 'city',
        message: 'El nombre de la ciudad es demasiado corto',
        severity: 'error',
      })
    } else {
      cleaned.city = normalizeCityName(city)
    }
  }

  if (data.province !== undefined) {
    cleaned.province = normalizeProvinceName(data.province.trim())
  }

  if (data.municipality !== undefined) {
    cleaned.municipality = data.municipality.trim()
  }

  if (data.postalCode !== undefined) {
    const postalCode = data.postalCode.trim()
    if (/^\d{5}$/.test(postalCode)) {
      cleaned.postalCode = postalCode
    } else if (postalCode) {
      errors.push({
        field: 'postalCode',
        message: 'Código postal inválido (debe ser 5 dígitos)',
        severity: 'warning',
      })
    }
  }

  if (data.latitude !== undefined) {
    if (data.latitude >= -90 && data.latitude <= 90) {
      cleaned.latitude = data.latitude
    } else {
      errors.push({
        field: 'latitude',
        message: 'Latitud fuera de rango válido (-90 a 90)',
        severity: 'error',
      })
    }
  }

  if (data.longitude !== undefined) {
    if (data.longitude >= -180 && data.longitude <= 180) {
      cleaned.longitude = data.longitude
    } else {
      errors.push({
        field: 'longitude',
        message: 'Longitud fuera de rango válido (-180 a 180)',
        severity: 'error',
      })
    }
  }

  if (data.cadastralRef !== undefined) {
    const ref = data.cadastralRef.replace(/\s/g, '').toUpperCase()
    if (/^[A-Z0-9]{14,20}$/.test(ref)) {
      cleaned.cadastralRef = ref
    } else if (ref) {
      errors.push({
        field: 'cadastralRef',
        message: 'Referencia catastral con formato inválido',
        severity: 'warning',
      })
    }
  }

  if (data.purchaseDate !== undefined) {
    const date = new Date(data.purchaseDate)
    if (!isNaN(date.getTime()) && date <= new Date()) {
      cleaned.purchaseDate = data.purchaseDate
    } else if (data.purchaseDate) {
      errors.push({
        field: 'purchaseDate',
        message: 'Fecha de compra inválida o futura',
        severity: 'error',
      })
    }
  }

  if (data.purchasePrice !== undefined) {
    if (data.purchasePrice >= 0 && data.purchasePrice < 100000000) {
      cleaned.purchasePrice = data.purchasePrice
    } else if (data.purchasePrice !== null) {
      errors.push({
        field: 'purchasePrice',
        message: 'Precio de compra fuera de rango razonable',
        severity: 'warning',
      })
    }
  }

  if (data.surfaceArea !== undefined) {
    if (data.surfaceArea >= 0 && data.surfaceArea < 100000) {
      cleaned.surfaceArea = data.surfaceArea
    } else if (data.surfaceArea !== null) {
      errors.push({
        field: 'surfaceArea',
        message: 'Superficie fuera de rango razonable',
        severity: 'warning',
      })
    }
  }

  if (data.currentRent !== undefined) {
    if (data.currentRent >= 0 && data.currentRent < 100000) {
      cleaned.currentRent = data.currentRent
    } else if (data.currentRent !== null) {
      errors.push({
        field: 'currentRent',
        message: 'Precio de alquiler fuera de rango razonable',
        severity: 'warning',
      })
    }
  }

  const hasErrors = errors.filter(e => e.severity === 'error').length > 0

  return {
    isValid: !hasErrors,
    data: hasErrors ? undefined : { ...data, ...cleaned } as PropertyData,
    errors,
    cleaned,
  }
}

function normalizeCityName(city: string): string {
  return city
    .toLowerCase()
    .replace(/[áàäâ]/g, 'a')
    .replace(/[éèëê]/g, 'e')
    .replace(/[íìïî]/g, 'i')
    .replace(/[óòöô]/g, 'o')
    .replace(/[úùüû]/g, 'u')
    .replace(/ñ/g, 'n')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function normalizeProvinceName(province: string): string {
  const provinceMap: Record<string, string> = {
    'alicante': 'Alacant',
    'valencia': 'València',
    'castellon': 'Castelló',
    'la rioja': 'La Rioja',
    'navarra': 'Navarra',
    'mallorca': 'Illes Balears',
    'menorca': 'Illes Balears',
    'ibiza': 'Illes Balears',
    'formentera': 'Illes Balears',
  }
  
  const normalized = province.toLowerCase().trim()
  return provinceMap[normalized] || normalizeCityName(province)
}

export function deduplicateProperties<T extends { id?: string; cadastralRef?: string; address?: string }>(
  properties: T[]
): { unique: T[]; duplicates: T[][] } {
  const seen = new Map<string, T>()
  const duplicates: T[][] = []

  for (const property of properties) {
    const key = property.cadastralRef || 
                generateAddressKey(property.address || '') ||
                property.id ||
                JSON.stringify(property)
    
    if (seen.has(key)) {
      const existing = seen.get(key)!
      const existingDupe = duplicates.find(d => d[0] === existing)
      
      if (existingDupe) {
        existingDupe.push(property)
      } else {
        duplicates.push([existing, property])
      }
    } else {
      seen.set(key, property)
    }
  }

  return {
    unique: Array.from(seen.values()),
    duplicates,
  }
}

function generateAddressKey(address: string): string {
  return address
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}
