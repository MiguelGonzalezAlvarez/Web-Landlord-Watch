import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { analyzePurchasePatterns, FUND_PATTERNS, type Property } from '@/lib/fund-detection/patterns'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/api-auth'

export const dynamic = 'force-dynamic'

async function fetchFundAnalysisFromDB() {
  const properties = await prisma.property.findMany({
    where: { ownershipType: 'FUND' },
    select: {
      id: true,
      address: true,
      city: true,
      province: true,
      municipality: true,
      purchasePrice: true,
      fundName: true,
    },
  })

  const props: Property[] = properties.map(p => ({
    id: p.id,
    cadastralRef: p.id,
    address: p.address,
    city: p.city,
    province: p.province,
    municipality: p.municipality,
    purchasePrice: p.purchasePrice || undefined,
    sellerName: p.fundName || undefined,
    sellerType: 'fund' as const,
  }))

  return props
}

export async function GET() {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) {
    return authResult
  }

  const useDatabase = false

  let properties: Property[]

  if (useDatabase) {
    try {
      properties = await fetchFundAnalysisFromDB()
    } catch (error) {
      console.error('Database error, falling back to sample data:', error)
      const data = getCombinedSampleData()
      properties = data.features.map(f => ({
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
    }
  } else {
    const data = getCombinedSampleData()
    properties = data.features.map(f => ({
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
  }

  const patterns = analyzePurchasePatterns(properties)

  const fundPatterns = patterns.filter(p => p.isLikelyFund)
  const totalVolume = fundPatterns.reduce((sum, p) => sum + p.totalVolume, 0)
  const totalProperties = fundPatterns.reduce((sum, p) => sum + p.propertyCount, 0)

  const knownFunds = FUND_PATTERNS.FUND_COMPANY_PATTERNS.map(p => p.source)
    .filter((s): s is string => typeof s === 'string')

  return NextResponse.json({
    summary: {
      totalBuyers: patterns.length,
      identifiedFunds: fundPatterns.length,
      fundVolumePercentage: properties.length > 0 
        ? Math.round((totalProperties / properties.length) * 100) 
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
  })
}
