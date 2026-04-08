export interface Property {
  id: string
  cadastralRef?: string
  address: string
  city: string
  province: string
  municipality: string
  purchaseDate?: Date
  purchasePrice?: number
  surfaceArea?: number
  sellerName?: string
  sellerType?: 'individual' | 'company' | 'fund' | 'unknown'
}

export interface FundDetectionResult {
  isLikelyFund: boolean
  confidence: number
  indicators: FundIndicator[]
  suggestedFundName?: string
}

export interface FundIndicator {
  type: 'sicav' | 'bulk_purchase' | 'frequency' | 'company_pattern' | 'price_anomaly'
  weight: number
  description: string
  evidence: string
}

export interface PurchasePattern {
  buyerId: string
  buyerName: string
  propertyCount: number
  totalVolume: number
  locations: string[]
  dateRange: { start: Date; end: Date }
  averagePrice: number
  isLikelyFund: boolean
  confidence: number
}

export const FUND_PATTERNS = {
  SICAV_PATTERNS: [
    /sicav/i,
    /sociedad\s*de\s*inversión\s*de\s*capital\s*variable/i,
    /fondo\s*de\s*inversión/i,
    /reit/i,
    /inmob[iy]liaria/i,
  ],
  
  FUND_COMPANY_PATTERNS: [
    /blackstone/i,
    /cerberus/i,
    /azora/i,
    /vivenio/i,
    /greystar/i,
    /warburg/i,
    /apollo/i,
    /starwood/i,
    /mg\s*capital/i,
    /norwegian/i,
    /apollo\s*global/i,
    /kohlberg/i,
    /carlyle/i,
  ],
  
  BULK_THRESHOLD: 5,
  TIME_WINDOW_DAYS: 180,
  MIN_FUND_VOLUME: 5000000,
  MIN_CONFIDENCE: 0.6,
}

export function detectFundOwnership(property: Property): FundDetectionResult {
  const indicators: FundIndicator[] = []
  
  if (property.sellerName) {
    for (const pattern of FUND_PATTERNS.SICAV_PATTERNS) {
      if (pattern.test(property.sellerName)) {
        indicators.push({
          type: 'sicav',
          weight: 0.4,
          description: 'Nombre contiene patrón típico de fondo/SICAV',
          evidence: property.sellerName,
        })
      }
    }
    
    for (const pattern of FUND_PATTERNS.FUND_COMPANY_PATTERNS) {
      if (pattern.test(property.sellerName)) {
        indicators.push({
          type: 'company_pattern',
          weight: 0.5,
          description: 'Vendedor coincide con nombre de fondo conocido',
          evidence: property.sellerName,
        })
      }
    }
  }
  
  if (property.purchasePrice && property.purchasePrice > 1000000) {
    indicators.push({
      type: 'price_anomaly',
      weight: 0.2,
      description: 'Precio de compra elevado (>1M€)',
      evidence: `${property.purchasePrice.toLocaleString()}€`,
    })
  }
  
  if (property.sellerType === 'fund') {
    indicators.push({
      type: 'company_pattern',
      weight: 0.6,
      description: 'Tipo de vendedor identificado como fondo',
      evidence: property.sellerType,
    })
  }
  
  const totalWeight = indicators.reduce((sum, i) => sum + i.weight, 0)
  const confidence = Math.min(totalWeight, 1)
  const isLikelyFund = confidence >= FUND_PATTERNS.MIN_CONFIDENCE
  
  const fundName = indicators
    .filter(i => i.type === 'company_pattern')
    .map(i => i.evidence)
    .find(() => true)
  
  return {
    isLikelyFund,
    confidence,
    indicators,
    suggestedFundName: fundName,
  }
}

export function analyzePurchasePatterns(properties: Property[]): PurchasePattern[] {
  const groupedBySeller = new Map<string, Property[]>()
  
  for (const property of properties) {
    const sellerKey = property.sellerName || property.sellerType || 'unknown'
    if (!groupedBySeller.has(sellerKey)) {
      groupedBySeller.set(sellerKey, [])
    }
    groupedBySeller.get(sellerKey)!.push(property)
  }
  
  const patterns: PurchasePattern[] = []
  
  for (const [buyerId, buyerProperties] of groupedBySeller) {
    if (buyerProperties.length < 2) continue
    
    const prices = buyerProperties
      .filter(p => p.purchasePrice)
      .map(p => p.purchasePrice!)
    
    const dates = buyerProperties
      .filter(p => p.purchaseDate)
      .map(p => p.purchaseDate!.getTime())
    
    const totalVolume = prices.reduce((sum, p) => sum + p, 0)
    
    patterns.push({
      buyerId,
      buyerName: buyerProperties[0].sellerName || buyerId,
      propertyCount: buyerProperties.length,
      totalVolume,
      locations: [...new Set(buyerProperties.map(p => p.city))],
      dateRange: {
        start: new Date(Math.min(...dates.length > 0 ? dates : [Date.now()])),
        end: new Date(Math.max(...dates.length > 0 ? dates : [Date.now()])),
      },
      averagePrice: prices.length > 0 ? totalVolume / prices.length : 0,
      isLikelyFund: buyerProperties.length >= FUND_PATTERNS.BULK_THRESHOLD || 
                   totalVolume >= FUND_PATTERNS.MIN_FUND_VOLUME,
      confidence: calculatePatternConfidence(buyerProperties.length, totalVolume),
    })
  }
  
  return patterns.sort((a, b) => b.totalVolume - a.totalVolume)
}

function calculatePatternConfidence(count: number, volume: number): number {
  let confidence = 0
  
  if (count >= 10) confidence += 0.4
  else if (count >= 5) confidence += 0.25
  else if (count >= 3) confidence += 0.15
  
  if (volume >= 10000000) confidence += 0.4
  else if (volume >= 5000000) confidence += 0.25
  else if (volume >= 1000000) confidence += 0.15
  
  return Math.min(confidence, 1)
}

export function inferFundOwnership(property: Property): {
  ownershipType: 'FUND' | 'PRIVATE' | 'UNKNOWN'
  fundName?: string
} {
  const result = detectFundOwnership(property)
  
  if (result.isLikelyFund) {
    return {
      ownershipType: 'FUND',
      fundName: result.suggestedFundName,
    }
  }
  
  return {
    ownershipType: 'UNKNOWN',
  }
}
