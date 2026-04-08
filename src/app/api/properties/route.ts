import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { PropertyGeoJSON } from '@/types/geo'
import { getCache, setCache, cacheKeys, CACHE_TTL } from '@/lib/cache'
import { checkRateLimit, rateLimitResponse, rateLimitHeaders } from '@/lib/rate-limit'
import { prisma } from '@/lib/prisma'
import { Prisma } from '@prisma/client'
import { requireAuth } from '@/lib/api-auth'

export const dynamic = 'force-dynamic'

const MAX_FEATURES_PER_REQUEST = 1000

interface PaginationMeta {
  total: number
  returned: number
  page: number
  limit: number
  hasMore: boolean
}

async function fetchFromDatabase(params: {
  country?: string | null
  ownershipType?: string | null
  north?: number
  south?: number
  east?: number
  west?: number
  page: number
  limit: number
}): Promise<PropertyGeoJSON & { _meta?: PaginationMeta }> {
  const where: Prisma.PropertyWhereInput = {}

  if (params.country && params.country !== 'ALL') {
    where.country = params.country === 'ES' ? 'ES' : 'PT'
  }

  if (params.ownershipType && params.ownershipType !== 'ALL') {
    where.ownershipType = params.ownershipType as 'FUND' | 'PRIVATE' | 'UNKNOWN'
  }

  if (params.north && params.south && params.east && params.west) {
    where.latitude = {
      gte: params.south,
      lte: params.north,
    }
    where.longitude = {
      gte: params.west,
      lte: params.east,
    }
  }

  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      skip: (params.page - 1) * params.limit,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.property.count({ where }),
  ])

  const features: PropertyGeoJSON['features'] = properties.map(p => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [p.longitude, p.latitude] as [number, number],
    },
    properties: {
      id: p.id,
      address: p.address,
      city: p.city,
      province: p.province,
      propertyType: p.propertyType,
      ownershipType: p.ownershipType,
      fundName: p.fundName,
      purchasePrice: p.purchasePrice,
      currentRent: p.currentRent,
      surfaceArea: p.surfaceArea,
      source: p.source,
      zoneId: p.zoneId || undefined,
    },
  }))

  return {
    type: 'FeatureCollection',
    features,
    _meta: {
      total,
      returned: features.length,
      page: params.page,
      limit: params.limit,
      hasMore: (params.page - 1) * params.limit + features.length < total,
    },
  }
}

function transformSampleData(data: PropertyGeoJSON, params: {
  country?: string | null
  ownershipType?: string | null
  north?: string | null
  south?: string | null
  east?: string | null
  west?: string | null
  page: number
  limit: number
}): PropertyGeoJSON & { _meta?: PaginationMeta } {
  let features = [...data.features]

  if (params.country && params.country !== 'ALL') {
    features = features.filter(f => {
      const lat = f.geometry.coordinates[1]
      return (params.country === 'ES' && lat > 36) || (params.country === 'PT' && lat <= 42 && lat > 36)
    })
  }

  if (params.ownershipType && params.ownershipType !== 'ALL') {
    features = features.filter(f => f.properties.ownershipType === params.ownershipType)
  }

  if (params.north && params.south && params.east && params.west) {
    const bounds = {
      north: parseFloat(params.north),
      south: parseFloat(params.south),
      east: parseFloat(params.east),
      west: parseFloat(params.west),
    }
    features = features.filter(f => {
      const [, lat] = f.geometry.coordinates
      const [lon] = f.geometry.coordinates
      return (
        lat >= bounds.south &&
        lat <= bounds.north &&
        lon >= bounds.west &&
        lon <= bounds.east
      )
    })
  }

  const total = features.length
  const startIndex = (params.page - 1) * params.limit
  const endIndex = startIndex + params.limit
  const paginatedFeatures = features.slice(startIndex, endIndex)

  return {
    type: 'FeatureCollection',
    features: paginatedFeatures,
    _meta: {
      total,
      returned: paginatedFeatures.length,
      page: params.page,
      limit: params.limit,
      hasMore: endIndex < total,
    },
  }
}

export async function GET(request: Request) {
  const authResult = await requireAuth()
  if (authResult instanceof NextResponse) {
    return authResult
  }

  const identifier = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                     request.headers.get('x-real-ip') || 
                     'unknown'
  
  const rateLimitResult = checkRateLimit(identifier, 'api')
  if (!rateLimitResult.allowed) {
    return rateLimitResponse(rateLimitResult.resetIn)
  }

  const { searchParams } = new URL(request.url)
  const country = searchParams.get('country')
  const ownershipType = searchParams.get('ownershipType')
  const north = searchParams.get('north')
  const south = searchParams.get('south')
  const east = searchParams.get('east')
  const west = searchParams.get('west')
  const page = parseInt(searchParams.get('page') || '1', 10)
  const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10), MAX_FEATURES_PER_REQUEST)
  const useCache = searchParams.get('nocache') !== 'true'
  const useDatabase = searchParams.get('db') === 'true'

  const cacheKey = cacheKeys.properties(
    JSON.stringify({ country, ownershipType, north, south, east, west, page, limit })
  )

  if (useCache) {
    const cached = getCache<PropertyGeoJSON & { _meta?: PaginationMeta }>(cacheKey)
    if (cached) {
      const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
      headers.set('X-Cache', 'HIT')
      return NextResponse.json(cached, { headers })
    }
  }

  let response: PropertyGeoJSON & { _meta?: PaginationMeta }

  if (useDatabase) {
    try {
      response = await fetchFromDatabase({
        country,
        ownershipType,
        north: north ? parseFloat(north) : undefined,
        south: south ? parseFloat(south) : undefined,
        east: east ? parseFloat(east) : undefined,
        west: west ? parseFloat(west) : undefined,
        page,
        limit,
      })
    } catch (error) {
      console.error('Database error, falling back to sample data:', error)
      const sampleData = getCombinedSampleData()
      response = transformSampleData(sampleData, { country, ownershipType, north, south, east, west, page, limit })
    }
  } else {
    const sampleData = getCombinedSampleData()
    response = transformSampleData(sampleData, { country, ownershipType, north, south, east, west, page, limit })
  }

  setCache(cacheKey, response, CACHE_TTL.SHORT)

  const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
  headers.set('X-Cache', 'MISS')
  headers.set('Cache-Control', 'private, max-age=60')

  return NextResponse.json(response, { headers })
}
