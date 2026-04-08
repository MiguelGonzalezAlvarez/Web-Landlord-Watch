interface RateLimitConfig {
  windowMs: number
  maxRequests: number
}

interface RateLimitEntry {
  count: number
  resetTime: number
}

const rateLimits: Record<string, RateLimitConfig> = {
  default: { windowMs: 60000, maxRequests: 100 },
  auth: { windowMs: 300000, maxRequests: 5 },
  api: { windowMs: 60000, maxRequests: 30 },
  intensive: { windowMs: 3600000, maxRequests: 10 },
}

const requestCounts = new Map<string, RateLimitEntry>()

function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIp = request.headers.get('x-real-ip')
  const cfConnectingIp = request.headers.get('cf-connecting-ip')
  
  return forwarded?.split(',')[0]?.trim() || 
         realIp || 
         cfConnectingIp || 
         'unknown'
}

export function checkRateLimit(
  identifier: string,
  limitType: keyof typeof rateLimits = 'default'
): { allowed: boolean; remaining: number; resetIn: number } {
  const config = rateLimits[limitType]
  const now = Date.now()
  const key = `${limitType}_${identifier}`
  
  let entry = requestCounts.get(key)
  
  if (!entry || entry.resetTime <= now) {
    entry = {
      count: 1,
      resetTime: now + config.windowMs,
    }
    requestCounts.set(key, entry)
    return {
      allowed: true,
      remaining: config.maxRequests - 1,
      resetIn: config.windowMs,
    }
  }
  
  entry.count++
  
  if (entry.count > config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetIn: entry.resetTime - now,
    }
  }
  
  return {
    allowed: true,
    remaining: config.maxRequests - entry.count,
    resetIn: entry.resetTime - now,
  }
}

export function rateLimitResponse(resetIn: number): Response {
  const retryAfter = Math.ceil(resetIn / 1000)
  
  return new Response(
    JSON.stringify({
      error: 'Too many requests',
      message: 'Has excedido el límite de peticiones. Inténtalo más tarde.',
      retryAfter,
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfter.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': new Date(Date.now() + resetIn).toISOString(),
      },
    }
  )
}

export function rateLimitHeaders(remaining: number, resetIn: number): Headers {
  const headers = new Headers()
  headers.set('X-RateLimit-Remaining', remaining.toString())
  headers.set('X-RateLimit-Reset', new Date(Date.now() + resetIn).toISOString())
  return headers
}

export function withRateLimit(
  handler: (request: Request) => Promise<Response>,
  limitType: keyof typeof rateLimits = 'default'
) {
  return async (request: Request): Promise<Response> => {
    const identifier = getClientIdentifier(request)
    const result = checkRateLimit(identifier, limitType)
    
    if (!result.allowed) {
      return rateLimitResponse(result.resetIn)
    }
    
    const response = await handler(request)
    
    if (response.ok) {
      const headers = rateLimitHeaders(result.remaining, result.resetIn)
      response.headers.forEach((value, key) => {
        if (!headers.has(key)) {
          headers.set(key, value)
        }
      })
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      })
    }
    
    return response
  }
}

setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of requestCounts) {
    if (entry.resetTime <= now) {
      requestCounts.delete(key)
    }
  }
}, 60000)

export { rateLimits }
