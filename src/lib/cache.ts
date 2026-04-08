const CACHE_TTL = {
  SHORT: 60,
  MEDIUM: 300,
  LONG: 3600,
  DAY: 86400,
}

interface CacheEntry {
  data: unknown
  expiry: number
}

const cache = new Map<string, CacheEntry>()
let lastCleanup = Date.now()
const CLEANUP_INTERVAL = 60000
const MAX_CACHE_SIZE = 1000

function cleanupCache(): void {
  const now = Date.now()
  
  if (now - lastCleanup < CLEANUP_INTERVAL && cache.size < MAX_CACHE_SIZE) {
    return
  }
  
  for (const [key, entry] of cache.entries()) {
    if (entry.expiry < now) {
      cache.delete(key)
    }
  }
  
  if (cache.size > MAX_CACHE_SIZE) {
    const entries = Array.from(cache.entries())
    entries.sort((a, b) => a[1].expiry - b[1].expiry)
    
    const toRemove = entries.slice(0, Math.floor(MAX_CACHE_SIZE * 0.2))
    for (const [key] of toRemove) {
      cache.delete(key)
    }
  }
  
  lastCleanup = now
}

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

  cleanupCache()
  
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

  cleanupCache()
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

export { CACHE_TTL }
