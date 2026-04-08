import { NextResponse } from 'next/server'
import { getCombinedSampleData } from '@/lib/sample-data'
import { PropertyGeoJSON } from '@/types/geo'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const country = searchParams.get('country')
  const ownershipType = searchParams.get('ownershipType')
  const north = searchParams.get('north')
  const south = searchParams.get('south')
  const east = searchParams.get('east')
  const west = searchParams.get('west')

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

  return NextResponse.json(data)
}
