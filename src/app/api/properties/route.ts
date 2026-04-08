import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { PropertyGeoJSON } from '@/types/geo'
import { getCache, setCache, cacheKeys, CACHE_TTL } from '@/lib/cache'
import { checkRateLimit, rateLimitResponse, rateLimitHeaders } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const MAX_FEATURES_PER_REQUEST = 1000

interface PaginationMeta {
  total: number
  returned: number
  page: number
  limit: number
  hasMore: boolean
}

export async function GET(request: Request) {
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
  const sortBy = searchParams.get('sortBy') || 'id'
  const sortOrder = searchParams.get('sortOrder') || 'asc'
  const cluster = searchParams.get('cluster') === 'true'

  const cacheKey = cacheKeys.properties(
    JSON.stringify({ country, ownershipType, north, south, east, west, page, limit, sortBy, sortOrder })
  )

  let data: PropertyGeoJSON = { type: 'FeatureCollection', features: [] }

  if (useCache) {
    const cached = getCache<PropertyGeoJSON>(cacheKey)
    if (cached) {
      const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
      headers.set('X-Cache', 'HIT')
      return NextResponse.json(cached, { headers })
    }
  }

  data = getCombinedSampleData()

  if (country && country !== 'ALL') {
    data.features = data.features.filter(f => {
      const lat = f.geometry.coordinates[1]
      return (country === 'ES' && lat > 36) || (country === 'PT' && lat <= 42 && lat > 36)
    })
  }

  if (ownershipType && ownershipType !== 'ALL') {
    data.features = data.features.filter(
      f => f.properties.ownershipType === ownershipType
    )
  }

  if (north && south && east && west) {
    const bounds = {
      north: parseFloat(north),
      south: parseFloat(south),
      east: parseFloat(east),
      west: parseFloat(west),
    }
    data.features = data.features.filter(f => {
      const [lon, lat] = f.geometry.coordinates
      return (
        lat >= bounds.south &&
        lat <= bounds.north &&
        lon >= bounds.west &&
        lon <= bounds.east
      )
    })
  }

  if (sortBy === 'rent') {
    data.features.sort((a, b) => {
      const aRent = a.properties.currentRent || 0
      const bRent = b.properties.currentRent || 0
      return sortOrder === 'desc' ? bRent - aRent : aRent - bRent
    })
  } else if (sortBy === 'price') {
    data.features.sort((a, b) => {
      const aPrice = a.properties.purchasePrice || 0
      const bPrice = b.properties.purchasePrice || 0
      return sortOrder === 'desc' ? bPrice - aPrice : aPrice - bPrice
    })
  } else if (sortBy === 'fundPercentage') {
    data.features.sort((a, b) => {
      const aIsFund = a.properties.ownershipType === 'FUND' ? 1 : 0
      const bIsFund = b.properties.ownershipType === 'FUND' ? 1 : 0
      return sortOrder === 'desc' ? bIsFund - aIsFund : aIsFund - bIsFund
    })
  }

  const total = data.features.length
  const startIndex = (page - 1) * limit
  const endIndex = startIndex + limit
  const paginatedFeatures = data.features.slice(startIndex, endIndex)

  const response: PropertyGeoJSON & { _meta?: PaginationMeta } = {
    type: 'FeatureCollection',
    features: paginatedFeatures,
  }

  response._meta = {
    total,
    returned: paginatedFeatures.length,
    page,
    limit,
    hasMore: endIndex < total,
  }

  setCache(cacheKey, response, CACHE_TTL.SHORT)

  const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
  headers.set('X-Cache', 'MISS')
  headers.set('Cache-Control', 'private, max-age=60')

  return NextResponse.json(response, { headers })
}
