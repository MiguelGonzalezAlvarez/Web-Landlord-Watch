import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  checkRateLimit,
  rateLimitResponse,
  rateLimitHeaders,
  withRateLimit,
  rateLimits,
} from '@/lib/rate-limit'

vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual('@/lib/rate-limit')
  return {
    ...actual,
  }
})

describe('Rate Limit Module', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('checkRateLimit', () => {
    it('should allow first request', () => {
      const result = checkRateLimit(`client-first-${Date.now()}`)
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(99)
      expect(result.resetIn).toBe(60000)
    })

    it('should track multiple requests from same client', () => {
      const clientId = `client-multi-${Date.now()}`
      checkRateLimit(clientId)
      checkRateLimit(clientId)
      const result = checkRateLimit(clientId)
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(97)
    })

    it('should track different clients separately', () => {
      const client1 = `client-a-${Date.now()}`
      const client2 = `client-b-${Date.now()}`
      checkRateLimit(client1)
      checkRateLimit(client1)
      const result = checkRateLimit(client2)
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(99)
    })

    it('should use auth limits for auth type', () => {
      const result = checkRateLimit(`client-auth-${Date.now()}`, 'auth')
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(4)
      expect(result.resetIn).toBe(300000)
    })

    it('should use api limits for api type', () => {
      const result = checkRateLimit(`client-api-${Date.now()}`, 'api')
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(29)
      expect(result.resetIn).toBe(60000)
    })

    it('should use intensive limits for intensive type', () => {
      const result = checkRateLimit(`client-int-${Date.now()}`, 'intensive')
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(9)
      expect(result.resetIn).toBe(3600000)
    })

    it('should block when limit exceeded', () => {
      const clientId = `client-block-${Date.now()}`
      for (let i = 0; i < 100; i++) {
        checkRateLimit(clientId)
      }
      const result = checkRateLimit(clientId)
      
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('should block auth requests after 5 attempts', () => {
      const clientId = `client-auth-block-${Date.now()}`
      for (let i = 0; i < 5; i++) {
        checkRateLimit(clientId, 'auth')
      }
      const result = checkRateLimit(clientId, 'auth')
      
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('should reset after window expires', () => {
      const clientId = `client-reset-${Date.now()}`
      checkRateLimit(clientId)
      vi.advanceTimersByTime(60001)
      const result = checkRateLimit(clientId)
      
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(99)
    })
  })

  describe('rateLimitResponse', () => {
    it('should return 429 status', () => {
      const response = rateLimitResponse(60000)
      
      expect(response.status).toBe(429)
    })

    it('should include retryAfter in body', async () => {
      const response = rateLimitResponse(60000)
      const body = await response.json()
      
      expect(body.retryAfter).toBe(60)
    })

    it('should include error message', async () => {
      const response = rateLimitResponse(60000)
      const body = await response.json()
      
      expect(body.error).toBe('Too many requests')
    })

    it('should set Retry-After header', () => {
      const response = rateLimitResponse(60000)
      
      expect(response.headers.get('Retry-After')).toBe('60')
    })

    it('should set X-RateLimit-Remaining header', () => {
      const response = rateLimitResponse(60000)
      
      expect(response.headers.get('X-RateLimit-Remaining')).toBe('0')
    })
  })

  describe('rateLimitHeaders', () => {
    it('should set X-RateLimit-Remaining header', () => {
      const headers = rateLimitHeaders(50, 60000)
      
      expect(headers.get('X-RateLimit-Remaining')).toBe('50')
    })

    it('should set X-RateLimit-Reset header with timestamp', () => {
      const now = Date.now()
      const headers = rateLimitHeaders(50, 60000)
      const resetTime = new Date(now + 60000).toISOString()
      
      expect(headers.get('X-RateLimit-Reset')).toBe(resetTime)
    })
  })

  describe('withRateLimit', () => {
    it('should allow request when under limit', async () => {
      const handler = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 })
      )
      
      const wrappedHandler = withRateLimit(handler)
      const response = await wrappedHandler(new Request('http://localhost'))
      
      expect(response.status).toBe(200)
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('should add rate limit headers to successful response', async () => {
      const handler = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: true }), { status: 200 })
      )
      
      const wrappedHandler = withRateLimit(handler)
      const response = await wrappedHandler(new Request('http://localhost'))
      
      expect(response.headers.has('X-RateLimit-Remaining')).toBe(true)
    })

    it('should not add rate limit headers to error response', async () => {
      const handler = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: 'Bad Request' }), { status: 400 })
      )
      
      const wrappedHandler = withRateLimit(handler)
      const response = await wrappedHandler(new Request('http://localhost'))
      
      expect(response.headers.has('X-RateLimit-Remaining')).toBe(false)
    })
  })

  describe('rateLimits config', () => {
    it('should have default config', () => {
      expect(rateLimits.default).toEqual({
        windowMs: 60000,
        maxRequests: 100,
      })
    })

    it('should have auth config', () => {
      expect(rateLimits.auth).toEqual({
        windowMs: 300000,
        maxRequests: 5,
      })
    })

    it('should have api config', () => {
      expect(rateLimits.api).toEqual({
        windowMs: 60000,
        maxRequests: 30,
      })
    })

    it('should have intensive config', () => {
      expect(rateLimits.intensive).toEqual({
        windowMs: 3600000,
        maxRequests: 10,
      })
    })
  })
})
