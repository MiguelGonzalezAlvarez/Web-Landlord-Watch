import { renderHook } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useProperties } from '@/hooks/useProperties'

vi.mock('@/lib/cache', () => ({
  getCache: vi.fn().mockReturnValue(null),
  setCache: vi.fn(),
  invalidateCache: vi.fn(),
  cacheKeys: {
    properties: (filters?: string) => `properties_${filters || 'all'}`,
  },
}))

const mockFetch = vi.fn()
global.fetch = mockFetch

describe('useProperties Hook', () => {
  const mockPropertiesResponse = {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [-3.7, 40.4] },
        properties: { id: '1', address: 'Test St', city: 'Madrid' },
      },
    ],
    _meta: {
      total: 1,
      returned: 1,
      page: 1,
      limit: 100,
      hasMore: false,
    },
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockPropertiesResponse),
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('return value structure', () => {
    it('should return properties object', () => {
      const { result } = renderHook(() => useProperties())
      expect(result.current.properties).toBeDefined()
      expect(result.current.properties).toHaveProperty('type')
      expect(result.current.properties).toHaveProperty('features')
    })

    it('should return loading boolean', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.loading).toBe('boolean')
    })

    it('should return error that can be null', () => {
      const { result } = renderHook(() => useProperties())
      expect(result.current.error === null || result.current.error instanceof Error).toBe(true)
    })

    it('should return hasMore boolean', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.hasMore).toBe('boolean')
    })

    it('should return page number', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.page).toBe('number')
    })

    it('should return total number', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.total).toBe('number')
    })

    it('should return loadMore function', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.loadMore).toBe('function')
    })

    it('should return refresh function', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.refresh).toBe('function')
    })

    it('should return setBounds function', () => {
      const { result } = renderHook(() => useProperties())
      expect(typeof result.current.setBounds).toBe('function')
    })

    it('should return bounds that can be null', () => {
      const { result } = renderHook(() => useProperties())
      expect(result.current.bounds === null || typeof result.current.bounds === 'object').toBe(true)
    })
  })

  describe('options', () => {
    it('should accept country option', () => {
      const { result } = renderHook(() => useProperties({ country: 'ES' }))
      expect(result.current).toBeDefined()
    })

    it('should accept ownershipType option', () => {
      const { result } = renderHook(() => useProperties({ ownershipType: 'FUND' }))
      expect(result.current).toBeDefined()
    })

    it('should accept pageSize option', () => {
      const { result } = renderHook(() => useProperties({ pageSize: 50 }))
      expect(result.current).toBeDefined()
    })

    it('should accept debounceMs option', () => {
      const { result } = renderHook(() => useProperties({ debounceMs: 500 }))
      expect(result.current).toBeDefined()
    })
  })
})
