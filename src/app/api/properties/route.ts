import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { PropertyGeoJSON } from '@/types/geo'
import { getCache, setCache, cacheKeys, CACHE_TTL } from '@/lib/cache'
import { checkRateLimit, rateLimitResponse, rateLimitHeaders } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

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
  const useCache = searchParams.get('nocache') !== 'true'

  const cacheKey = cacheKeys.properties(
    JSON.stringify({ country, ownershipType, north, south, east, west })
  )

  if (useCache) {
    const cached = getCache<PropertyGeoJSON>(cacheKey)
    if (cached) {
      const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
      headers.set('X-Cache', 'HIT')
      return NextResponse.json(cached, { headers })
    }
  }

  const data: PropertyGeoJSON = getCombinedSampleData()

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

  setCache(cacheKey, data, CACHE_TTL.SHORT)

  const headers = rateLimitHeaders(rateLimitResult.remaining, rateLimitResult.resetIn)
  headers.set('X-Cache', 'MISS')
  headers.set('Cache-Control', 'private, max-age=60')

  return NextResponse.json(data, { headers })
}
