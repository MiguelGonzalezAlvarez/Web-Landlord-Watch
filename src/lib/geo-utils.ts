import { PropertyGeoJSON, ZoneStats, CityCluster, ZoneGeoJSON } from '@/types/geo'

export function calculateZoneStats(data: PropertyGeoJSON, zoneName: string): ZoneStats {
  const properties = data.features.filter(
    f => f.properties.zoneName === zoneName || f.properties.city === zoneName
  )
  
  const fundOwned = properties.filter(p => p.properties.ownershipType === 'FUND')
  const privateOwned = properties.filter(p => p.properties.ownershipType === 'PRIVATE')
  const unknownOwned = properties.filter(p => p.properties.ownershipType === 'UNKNOWN')
  
  const rents = properties
    .filter(p => p.properties.currentRent)
    .map(p => p.properties.currentRent!)
  
  const prices = properties
    .filter(p => p.properties.purchasePrice)
    .map(p => p.properties.purchasePrice!)

  return {
    id: zoneName.toLowerCase().replace(/\s+/g, '-'),
    name: zoneName,
    city: properties[0]?.properties.city || zoneName,
    totalProperties: properties.length,
    fundOwned: fundOwned.length,
    privateOwned: privateOwned.length,
    unknownOwned: unknownOwned.length,
    fundPercentage: properties.length > 0 
      ? Math.round((fundOwned.length / properties.length) * 100) 
      : 0,
    avgRent: rents.length > 0 
      ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length) 
      : 0,
    totalPurchaseVolume: prices.reduce((a, b) => a + b, 0),
    avgPurchasePrice: prices.length > 0 
      ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) 
      : 0,
    properties,
  }
}

export function clusterByCity(data: PropertyGeoJSON): CityCluster[] {
  const cityMap = new Map<string, PropertyGeoJSON['features']>()
  
  data.features.forEach(feature => {
    const city = feature.properties.city
    if (!cityMap.has(city)) {
      cityMap.set(city, [])
    }
    cityMap.get(city)!.push(feature)
  })
  
  return Array.from(cityMap.entries()).map(([city, properties]) => {
    const fundOwned = properties.filter(p => p.properties.ownershipType === 'FUND')
    const rents = properties
      .filter(p => p.properties.currentRent)
      .map(p => p.properties.currentRent!)
    const prices = properties
      .filter(p => p.properties.purchasePrice)
      .map(p => p.properties.purchasePrice!)

    const centroid = calculateCentroid(properties.map(p => p.geometry.coordinates))
    
    return {
      city,
      coordinates: centroid,
      properties,
      fundPercentage: properties.length > 0 
        ? Math.round((fundOwned.length / properties.length) * 100) 
        : 0,
      avgRent: rents.length > 0 
        ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length) 
        : 0,
      totalVolume: prices.reduce((a, b) => a + b, 0),
    }
  }).sort((a, b) => b.properties.length - a.properties.length)
}

export function calculateCentroid(coordinates: [number, number][]): [number, number] {
  if (coordinates.length === 0) return [0, 0]
  
  const sumLon = coordinates.reduce((sum, c) => sum + c[0], 0)
  const sumLat = coordinates.reduce((sum, c) => sum + c[1], 0)
  
  return [sumLon / coordinates.length, sumLat / coordinates.length]
}

export function generateHeatmapData(data: PropertyGeoJSON): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = data.features.map(feature => ({
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates: feature.geometry.coordinates,
    },
    properties: {
      weight: feature.properties.ownershipType === 'FUND' ? 2 : 1,
      ownershipType: feature.properties.ownershipType,
      rent: feature.properties.currentRent || 0,
    },
  }))

  return {
    type: 'FeatureCollection',
    features,
  }
}

export function generateZonePolygons(clusters: CityCluster[]): ZoneGeoJSON {
  return {
    type: 'FeatureCollection',
    features: clusters.map(cluster => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Polygon' as const,
        coordinates: [generateCirclePolygon(cluster.coordinates, cluster.properties.length)],
      },
      properties: {
        id: cluster.city.toLowerCase().replace(/\s+/g, '-'),
        name: cluster.city,
        level: 'city',
        country: cluster.coordinates[1] > 38 ? 'ES' as const : 'PT' as const,
        fundPercentage: cluster.fundPercentage,
        totalProperties: cluster.properties.length,
        fundOwnedCount: cluster.properties.filter(p => p.properties.ownershipType === 'FUND').length,
        avgRent: cluster.avgRent,
        totalPurchaseVolume: cluster.totalVolume,
      },
    })),
  }
}

function generateCirclePolygon(center: [number, number], propertyCount: number): number[][] {
  const radius = Math.min(0.15, 0.05 + propertyCount * 0.01)
  const points: number[][] = []
  const numPoints = 32
  
  for (let i = 0; i <= numPoints; i++) {
    const angle = (i / numPoints) * 2 * Math.PI
    points.push([
      center[0] + radius * Math.cos(angle),
      center[1] + radius * Math.sin(angle),
    ])
  }
  
  return points
}

export function filterByBounds(
  data: PropertyGeoJSON,
  bounds: { north: number; south: number; east: number; west: number }
): PropertyGeoJSON {
  return {
    type: 'FeatureCollection',
    features: data.features.filter(feature => {
      const [lon, lat] = feature.geometry.coordinates
      return (
        lat >= bounds.south &&
        lat <= bounds.north &&
        lon >= bounds.west &&
        lon <= bounds.east
      )
    }),
  }
}
