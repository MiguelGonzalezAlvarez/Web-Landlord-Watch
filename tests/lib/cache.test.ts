import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  getCache,
  setCache,
  invalidateCache,
  getCachedOrFetch,
  cacheKeys,
  CACHE_TTL,
} from '@/lib/cache'

describe('Cache Module', () => {
  beforeEach(() => {
    invalidateCache()
  })

  afterEach(() => {
    invalidateCache()
  })

  describe('setCache and getCache', () => {
    it('should store and retrieve string data', () => {
      setCache('test-string', 'hello world')
      const result = getCache<string>('test-string')
      expect(result).toBe('hello world')
    })

    it('should store and retrieve number data', () => {
      setCache('test-number', 42)
      const result = getCache<number>('test-number')
      expect(result).toBe(42)
    })

    it('should store and retrieve object data', () => {
      const obj = { name: 'test', value: 123 }
      setCache('test-object', obj)
      const result = getCache<typeof obj>('test-object')
      expect(result).toEqual(obj)
    })

    it('should store and retrieve array data', () => {
      const arr = [1, 2, 3, 'test']
      setCache('test-array', arr)
      const result = getCache<typeof arr>('test-array')
      expect(result).toEqual(arr)
    })

    it('should return null for non-existent key', () => {
      const result = getCache<string>('non-existent')
      expect(result).toBeNull()
    })

    it('should use default TTL of MEDIUM (300s)', () => {
      vi.useFakeTimers()
      const now = Date.now()
      setCache('test-ttl', 'data')
      vi.advanceTimersByTime(299 * 1000)
      expect(getCache<string>('test-ttl')).toBe('data')
      vi.useRealTimers()
    })

    it('should use custom TTL', () => {
      setCache('test-custom-ttl', 'data', 1)
      const result = getCache<string>('test-custom-ttl')
      expect(result).toBe('data')
    })

    it('should return null for expired data', () => {
      vi.useFakeTimers()
      setCache('test-expired', 'data', 1)
      vi.advanceTimersByTime(2000)
      const result = getCache<string>('test-expired')
      expect(result).toBeNull()
      vi.useRealTimers()
    })

    it('should overwrite existing data with same key', () => {
      setCache('test-overwrite', 'old')
      setCache('test-overwrite', 'new')
      const result = getCache<string>('test-overwrite')
      expect(result).toBe('new')
    })
  })

  describe('invalidateCache', () => {
    it('should remove single key', () => {
      setCache('key1', 'value1')
      setCache('key2', 'value2')
      invalidateCache('key1')
      expect(getCache<string>('key1')).toBeNull()
      expect(getCache<string>('key2')).toBe('value2')
    })

    it('should clear all cache when called without key', () => {
      setCache('key1', 'value1')
      setCache('key2', 'value2')
      setCache('key3', 'value3')
      invalidateCache()
      expect(getCache<string>('key1')).toBeNull()
      expect(getCache<string>('key2')).toBeNull()
      expect(getCache<string>('key3')).toBeNull()
    })
  })

  describe('getCachedOrFetch', () => {
    it('should return cached data without calling fetch', async () => {
      const fetchFn = vi.fn().mockResolvedValue('fresh data')
      setCache('cached', 'cached data')
      
      const result = await getCachedOrFetch('cached', fetchFn, 60)
      
      expect(result).toBe('cached data')
      expect(fetchFn).not.toHaveBeenCalled()
    })

    it('should call fetch and cache result when no cache exists', async () => {
      const fetchFn = vi.fn().mockResolvedValue('fresh data')
      
      const result = await getCachedOrFetch('uncached', fetchFn, 60)
      
      expect(result).toBe('fresh data')
      expect(fetchFn).toHaveBeenCalledTimes(1)
    })

    it('should cache fetch result', async () => {
      const fetchFn = vi.fn().mockResolvedValue('fresh data')
      
      await getCachedOrFetch('uncached', fetchFn, 60)
      
      const cached = getCache<string>('uncached')
      expect(cached).toBe('fresh data')
    })

    it('should use default TTL', async () => {
      const fetchFn = vi.fn().mockResolvedValue('data')
      await getCachedOrFetch('test', fetchFn)
      expect(getCache<string>('test')).toBe('data')
    })
  })

  describe('cacheKeys', () => {
    it('should generate properties key', () => {
      expect(cacheKeys.properties()).toBe('properties_all')
      expect(cacheKeys.properties('country=ES')).toBe('properties_country=ES')
    })

    it('should generate zones key', () => {
      expect(cacheKeys.zones()).toBe('zones_all')
      expect(cacheKeys.zones('ES')).toBe('zones_ES')
    })

    it('should generate stats key', () => {
      expect(cacheKeys.stats()).toBe('stats_global')
      expect(cacheKeys.stats('zone-1')).toBe('stats_zone-1')
    })

    it('should generate trends key', () => {
      expect(cacheKeys.trends()).toBe('trends_all')
      expect(cacheKeys.trends('month')).toBe('trends_month')
    })

    it('should generate userFavorites key', () => {
      expect(cacheKeys.userFavorites()).toBe('favorites_anonymous')
      expect(cacheKeys.userFavorites('user-1')).toBe('favorites_user-1')
    })
  })

  describe('CACHE_TTL', () => {
    it('should have SHORT constant', () => {
      expect(CACHE_TTL.SHORT).toBe(60)
    })

    it('should have MEDIUM constant', () => {
      expect(CACHE_TTL.MEDIUM).toBe(300)
    })

    it('should have LONG constant', () => {
      expect(CACHE_TTL.LONG).toBe(3600)
    })

    it('should have DAY constant', () => {
      expect(CACHE_TTL.DAY).toBe(86400)
    })
  })
})
