import { useState, useEffect, useCallback, useMemo } from 'react'
import { PropertyGeoJSON } from '@/types/geo'

interface UseViewportPropertiesOptions {
  initialData?: PropertyGeoJSON
  maxFeatures?: number
}

interface ViewportState {
  north: number
  south: number
  east: number
  west: number
}

interface UseViewportPropertiesReturn {
  data: PropertyGeoJSON
  loading: boolean
  error: Error | null
  viewportState: ViewportState | null
  setViewportState: (bounds: ViewportState | null) => void
  stats: {
    total: number
    fundCount: number
    privateCount: number
    unknownCount: number
    avgRent: number
  }
}

export function useViewportProperties(
  options: UseViewportPropertiesOptions = {}
): UseViewportPropertiesReturn {
  const { initialData, maxFeatures = 500 } = options

  const [data, setData] = useState<PropertyGeoJSON>(
    initialData || { type: 'FeatureCollection', features: [] }
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [viewportState, setViewportState] = useState<ViewportState | null>(null)

  useEffect(() => {
    if (!viewportState) {
      if (initialData) {
        setData(initialData)
      }
      return
    }

    const fetchInViewport = async () => {
      setLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams({
          north: String(viewportState.north),
          south: String(viewportState.south),
          east: String(viewportState.east),
          west: String(viewportState.west),
          limit: String(maxFeatures),
        })

        const response = await fetch(`/api/properties?${params.toString()}`)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        setData(result)
      } catch (err) {
        setError(err as Error)
        if (initialData) {
          setData(initialData)
        }
      } finally {
        setLoading(false)
      }
    }

    const debounceTimer = setTimeout(fetchInViewport, 150)
    return () => clearTimeout(debounceTimer)
  }, [viewportState, maxFeatures])

  const stats = useMemo(() => {
    const features = data.features
    const fundCount = features.filter(f => f.properties.ownershipType === 'FUND').length
    const privateCount = features.filter(f => f.properties.ownershipType === 'PRIVATE').length
    const unknownCount = features.filter(f => f.properties.ownershipType === 'UNKNOWN').length
    
    const rents = features
      .filter(f => f.properties.currentRent)
      .map(f => f.properties.currentRent || 0)
    
    const avgRent = rents.length > 0
      ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length)
      : 0

    return {
      total: features.length,
      fundCount,
      privateCount,
      unknownCount,
      avgRent,
    }
  }, [data])

  return {
    data,
    loading,
    error,
    viewportState,
    setViewportState,
    stats,
  }
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
