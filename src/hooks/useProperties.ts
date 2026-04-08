import { useState, useEffect, useCallback, useRef } from 'react'
import { PropertyGeoJSON } from '@/types/geo'

interface UsePropertiesOptions {
  country?: string
  ownershipType?: string
  pageSize?: number
  debounceMs?: number
  initialData?: PropertyGeoJSON
}

interface UsePropertiesReturn {
  properties: PropertyGeoJSON
  loading: boolean
  error: Error | null
  hasMore: boolean
  page: number
  total: number
  loadMore: () => void
  refresh: () => void
  setBounds: (bounds: { north: number; south: number; east: number; west: number } | null) => void
  bounds: { north: number; south: number; east: number; west: number } | null
}

interface PaginatedResponse extends PropertyGeoJSON {
  _meta?: {
    total: number
    returned: number
    page: number
    limit: number
    hasMore: boolean
  }
}

export function useProperties(options: UsePropertiesOptions = {}): UsePropertiesReturn {
  const {
    country = 'ALL',
    ownershipType = 'ALL',
    pageSize = 100,
    debounceMs = 300,
    initialData,
  } = options

  const [properties, setProperties] = useState<PropertyGeoJSON>(() => 
    initialData || { type: 'FeatureCollection', features: [] }
  )
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [total, setTotal] = useState(0)
  const [bounds, setBoundsState] = useState<{
    north: number
    south: number
    east: number
    west: number
  } | null>(null)

  const abortControllerRef = useRef<AbortController | null>(null)
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const allFeaturesRef = useRef<PropertyGeoJSON['features']>([])

  const buildUrl = useCallback((pageNum: number) => {
    const params = new URLSearchParams()
    if (country !== 'ALL') params.set('country', country)
    if (ownershipType !== 'ALL') params.set('ownershipType', ownershipType)
    params.set('page', String(pageNum))
    params.set('limit', String(pageSize))
    
    if (bounds) {
      params.set('north', String(bounds.north))
      params.set('south', String(bounds.south))
      params.set('east', String(bounds.east))
      params.set('west', String(bounds.west))
    }

    return `/api/properties?${params.toString()}`
  }, [country, ownershipType, pageSize, bounds])

  const fetchProperties = useCallback(async (pageNum: number, reset: boolean) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    abortControllerRef.current = new AbortController()
    
    try {
      setLoading(true)
      setError(null)

      const url = buildUrl(pageNum)
      const response = await fetch(url, {
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch properties: ${response.status}`)
      }

      const data: PaginatedResponse = await response.json()
      
      if (reset) {
        allFeaturesRef.current = data.features || []
      } else {
        allFeaturesRef.current = [...allFeaturesRef.current, ...(data.features || [])]
      }

      setProperties({
        type: 'FeatureCollection',
        features: allFeaturesRef.current,
      })
      
      if (data._meta) {
        setHasMore(data._meta.hasMore)
        setTotal(data._meta.total)
      }

    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError(err as Error)
      }
    } finally {
      setLoading(false)
    }
  }, [buildUrl])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      setPage(p => p + 1)
    }
  }, [loading, hasMore])

  const refresh = useCallback(() => {
    setPage(1)
    allFeaturesRef.current = []
    fetchProperties(1, true)
  }, [fetchProperties])

  const setBounds = useCallback((newBounds: typeof bounds) => {
    setBoundsState(newBounds)
    setPage(1)
    allFeaturesRef.current = []
  }, [])

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(() => {
      fetchProperties(1, true)
    }, debounceMs)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [country, ownershipType, bounds, debounceMs, fetchProperties])

  useEffect(() => {
    if (page > 1) {
      fetchProperties(page, false)
    }
  }, [page, fetchProperties])

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    properties,
    loading,
    error,
    hasMore,
    page,
    total,
    loadMore,
    refresh,
    setBounds,
    bounds,
  }
}
