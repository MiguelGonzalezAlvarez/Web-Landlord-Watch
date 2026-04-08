import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { analyzePurchasePatterns, FUND_PATTERNS, type Property } from '@/lib/fund-detection/patterns'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = getCombinedSampleData()

  const properties: Property[] = data.features.map(f => ({
    id: f.properties.id,
    cadastralRef: f.properties.id,
    address: f.properties.address,
    city: f.properties.city,
    province: f.properties.province,
    municipality: f.properties.city,
    purchasePrice: f.properties.purchasePrice || undefined,
    sellerName: f.properties.fundName || undefined,
    sellerType: f.properties.ownershipType === 'FUND' ? 'fund' : 
                 f.properties.ownershipType === 'PRIVATE' ? 'company' : 'unknown',
  }))

  const patterns = analyzePurchasePatterns(properties)

  const fundPatterns = patterns.filter(p => p.isLikelyFund)
  const totalVolume = fundPatterns.reduce((sum, p) => sum + p.totalVolume, 0)
  const totalProperties = fundPatterns.reduce((sum, p) => sum + p.propertyCount, 0)

  const knownFunds = FUND_PATTERNS.FUND_COMPANY_PATTERNS.map(p => p.source)
    .filter((s): s is string => typeof s === 'string')

  const response = {
    summary: {
      totalBuyers: patterns.length,
      identifiedFunds: fundPatterns.length,
      fundVolumePercentage: data.features.length > 0 
        ? Math.round((totalProperties / data.features.length) * 100) 
        : 0,
      totalVolume,
    },
    detectedFunds: fundPatterns.slice(0, 10).map(p => ({
      name: p.buyerName,
      propertyCount: p.propertyCount,
      totalVolume: p.totalVolume,
      locations: p.locations,
      confidence: Math.round(p.confidence * 100),
    })),
    patterns: patterns.slice(0, 20).map(p => ({
      buyer: p.buyerName,
      type: p.isLikelyFund ? 'Fondo detectado' : 'Comprador privado',
      properties: p.propertyCount,
      volume: p.totalVolume,
      avgPrice: Math.round(p.averagePrice),
      locations: p.locations,
    })),
    knownFundNames: knownFunds,
    thresholds: {
      bulkPurchaseThreshold: FUND_PATTERNS.BULK_THRESHOLD,
      minFundVolume: FUND_PATTERNS.MIN_FUND_VOLUME,
      minConfidence: FUND_PATTERNS.MIN_CONFIDENCE,
    },
  }

  return NextResponse.json(response)
}
