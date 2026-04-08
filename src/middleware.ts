import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PROTECTED_ROUTES = ['/profile', '/favorites', '/admin']
const AUTH_ROUTES = ['/auth/login', '/auth/register']

const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']

const SECURITY_HEADERS = {
  'X-DNS-Prefetch-Control': 'on',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  return response
}

function handleCORS(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin')
  
  if (!origin) {
    return null
  }

  const isAllowed = ALLOWED_ORIGINS.some(allowed => {
    if (allowed === '*') return true
    if (allowed === origin) return true
    if (allowed.endsWith('.vercel.app') && origin.endsWith('.vercel.app')) return true
    return false
  })

  if (!isAllowed) {
    return new NextResponse('CORS policy violation', {
      status: 403,
      headers: {
        'Content-Type': 'text/plain',
      },
    })
  }

  const response = new NextResponse(null, { status: 204 })
  response.headers.set('Access-Control-Allow-Origin', origin)
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  response.headers.set('Access-Control-Max-Age', '86400')
  
  return response
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (request.method === 'OPTIONS') {
    const corsResponse = handleCORS(request)
    if (corsResponse) {
      return addSecurityHeaders(corsResponse)
    }
  }

  const corsResponse = handleCORS(request)
  if (corsResponse && corsResponse.status !== 204) {
    return addSecurityHeaders(corsResponse)
  }

  const sessionCookie = request.cookies.get('authjs.session-token') || 
                        request.cookies.get('__Secure-authjs.session-token')
  const isAuthenticated = !!sessionCookie?.value
  
  const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname.startsWith(route))
  const isAuthRoute = AUTH_ROUTES.some(route => pathname.startsWith(route))
  
  let response: NextResponse

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    response = NextResponse.redirect(loginUrl)
  } else if (isAuthRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL('/', request.url))
  } else {
    response = NextResponse.next()
  }

  return addSecurityHeaders(response)
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
