const CACHE_TTL = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 3600,
  DAY: 86400,
}

const cache = new Map<string, { data: unknown; expiry: number }>()

export function getCache<T>(key: string): T | null {
  if (typeof window !== 'undefined') {
    const stored = sessionStorage.getItem(`cache_${key}`)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed.expiry > Date.now()) {
          return parsed.data as T
        }
        sessionStorage.removeItem(`cache_${key}`)
      } catch {
        sessionStorage.removeItem(`cache_${key}`)
      }
    }
    return null
  }

  const entry = cache.get(key)
  if (entry && entry.expiry > Date.now()) {
    return entry.data as T
  }
  cache.delete(key)
  return null
}

export function setCache<T>(key: string, data: T, ttlSeconds: number = CACHE_TTL.MEDIUM): void {
  const expiry = Date.now() + ttlSeconds * 1000

  if (typeof window !== 'undefined') {
    sessionStorage.setItem(
      `cache_${key}`,
      JSON.stringify({ data, expiry })
    )
    return
  }

  cache.set(key, { data, expiry })
}

export function invalidateCache(key?: string): void {
  if (key) {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(`cache_${key}`)
    }
    cache.delete(key)
    return
  }

  if (typeof window !== 'undefined') {
    const keysToRemove: string[] = []
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)
      if (key?.startsWith('cache_')) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach(k => sessionStorage.removeItem(k))
  }

  cache.clear()
}

export function getCachedOrFetch<T>(
  key: string,
  fetchFn: () => Promise<T>,
  ttlSeconds: number = CACHE_TTL.MEDIUM
): Promise<T> {
  const cached = getCache<T>(key)
  if (cached !== null) {
    return Promise.resolve(cached)
  }

  return fetchFn().then(data => {
    setCache(key, data, ttlSeconds)
    return data
  })
}

export const cacheKeys = {
  properties: (filters?: string) => `properties_${filters || 'all'}`,
  zones: (country?: string) => `zones_${country || 'all'}`,
  stats: (zoneId?: string) => `stats_${zoneId || 'global'}`,
  trends: (period?: string) => `trends_${period || 'all'}`,
  userFavorites: (userId?: string) => `favorites_${userId || 'anonymous'}`,
} as const

export function memoize<T extends (...args: unknown[]) => unknown>(
  fn: T,
  keyGenerator: (...args: Parameters<T>) => string,
  ttlSeconds: number = CACHE_TTL.MEDIUM
): T {
  const memoized = (...args: Parameters<T>): unknown => {
    const key = keyGenerator(...args)
    const cached = getCache(key)
    if (cached !== null) {
      return cached
    }
    const result = fn(...args)
    if (result instanceof Promise) {
      return result.then(data => {
        setCache(key, data, ttlSeconds)
        return data
      })
    }
    setCache(key, result, ttlSeconds)
    return result
  }
  return memoized as T
}

export { CACHE_TTL }
