import { renderHook } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useViewportProperties } from '@/hooks/useViewportProperties'

const mockFetch = vi.fn()
global.fetch = mockFetch

describe('useViewportProperties Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('return value structure', () => {
    it('should return data object', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(result.current.data).toBeDefined()
      expect(result.current.data).toHaveProperty('type')
      expect(result.current.data).toHaveProperty('features')
    })

    it('should return loading boolean', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(typeof result.current.loading).toBe('boolean')
    })

    it('should return error that can be null', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(result.current.error === null || result.current.error instanceof Error).toBe(true)
    })

    it('should return viewportState that can be null', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(result.current.viewportState === null || typeof result.current.viewportState === 'object').toBe(true)
    })

    it('should return setViewportState function', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(typeof result.current.setViewportState).toBe('function')
    })

    it('should return stats object', () => {
      const { result } = renderHook(() => useViewportProperties())
      expect(result.current.stats).toBeDefined()
      expect(result.current.stats).toHaveProperty('total')
      expect(result.current.stats).toHaveProperty('fundCount')
      expect(result.current.stats).toHaveProperty('privateCount')
      expect(result.current.stats).toHaveProperty('avgRent')
    })
  })

  describe('options', () => {
    it('should accept maxFeatures option', () => {
      const { result } = renderHook(() => useViewportProperties({ maxFeatures: 100 }))
      expect(result.current).toBeDefined()
    })
  })
})
