export type PropertyGeoJSON = {
  type: "FeatureCollection"
  features: PropertyFeature[]
}

export type PropertyFeature = {
  type: "Feature"
  geometry: {
    type: "Point"
    coordinates: [number, number]
  }
  properties: {
    id: string
    address: string
    city: string
    province: string
    propertyType: string
    ownershipType: string
    fundName: string | null
    purchasePrice: number | null
    currentRent: number | null
    surfaceArea: number | null
    source: string | null
    zoneId?: string
    zoneName?: string
  }
}

export type ZoneGeoJSON = {
  type: "FeatureCollection"
  features: ZoneFeature[]
}

export type ZoneFeature = {
  type: "Feature"
  geometry: {
    type: "Polygon"
    coordinates: number[][][]
  }
  properties: {
    id: string
    name: string
    level: string
    country: "ES" | "PT"
    fundPercentage: number
    totalProperties: number
    fundOwnedCount: number
    avgRent: number | null
    totalPurchaseVolume: number
  }
}

export type MapFilters = {
  country: "ES" | "PT" | "ALL"
  ownershipType: "ALL" | "FUND" | "PRIVATE" | "UNKNOWN"
  propertyType: "ALL" | "RESIDENTIAL" | "COMMERCIAL" | "INDUSTRIAL" | "LAND"
  minRent: number | null
  maxRent: number | null
  zoneId: string | null
  viewMode: "points" | "heatmap" | "zones"
}

export type MapBounds = {
  north: number
  south: number
  east: number
  west: number
}

export type ZoneStats = {
  id: string
  name: string
  city: string
  totalProperties: number
  fundOwned: number
  privateOwned: number
  unknownOwned: number
  fundPercentage: number
  avgRent: number
  totalPurchaseVolume: number
  avgPurchasePrice: number
  properties: PropertyFeature[]
}

export type CityCluster = {
  city: string
  coordinates: [number, number]
  properties: PropertyFeature[]
  fundPercentage: number
  avgRent: number
  totalVolume: number
}
