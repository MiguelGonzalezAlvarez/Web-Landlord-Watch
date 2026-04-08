import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextResponse } from 'next/server'
import {
  getSession,
  requireAuth,
  requireAdmin,
  unauthorizedResponse,
  forbiddenResponse,
  badRequestResponse,
  serverErrorResponse,
  type AuthUser,
} from '@/lib/api-auth'

type MockSession = { user: { id: string; email: string; name: string | null; role: string }; expires: string } | null

const mockAuth = vi.fn<() => Promise<MockSession>>()

vi.mock('@/auth/auth', () => ({
  auth: () => mockAuth(),
}))

describe('API Auth Helpers', () => {
  describe('getSession', () => {
    it('should return authenticated user when session exists', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
        expires: 'future-date',
      })

      const result = await getSession()
      
      expect(result.authenticated).toBe(true)
      expect(result.user).toEqual({
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user',
      })
    })

    it('should return null user when no session', async () => {
      mockAuth.mockResolvedValue(null)

      const result = await getSession()
      
      expect(result.authenticated).toBe(false)
      expect(result.user).toBeNull()
    })

    it('should return admin role correctly', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'admin-1',
          email: 'admin@example.com',
          name: 'Admin User',
          role: 'admin',
        },
        expires: 'future-date',
      })

      const result = await getSession()
      
      expect(result.authenticated).toBe(true)
      expect(result.user?.role).toBe('admin')
    })

    it('should default to user role when role is undefined', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          role: undefined as unknown as string,
        },
        expires: 'future-date',
      })

      const result = await getSession()
      
      expect(result.authenticated).toBe(true)
      expect(result.user?.role).toBe('user')
    })
  })

  describe('requireAuth', () => {
    beforeEach(() => {
      mockAuth.mockClear()
    })

    it('should return user when authenticated', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
        expires: 'future-date',
      })

      const result = await requireAuth()
      
      expect(result).not.toBeInstanceOf(NextResponse)
      const user = result as AuthUser
      expect(user.email).toBe('test@example.com')
    })

    it('should return 401 when not authenticated', async () => {
      mockAuth.mockResolvedValue(null)

      const result = await requireAuth()
      
      expect(result).toBeInstanceOf(NextResponse)
      const response = result as NextResponse
      expect(response.status).toBe(401)
    })
  })

  describe('requireAdmin', () => {
    beforeEach(() => {
      mockAuth.mockClear()
    })

    it('should return user when authenticated as admin', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'admin-1',
          email: 'admin@example.com',
          name: 'Admin User',
          role: 'admin',
        },
        expires: 'future-date',
      })

      const result = await requireAdmin()
      
      expect(result).not.toBeInstanceOf(NextResponse)
      const user = result as AuthUser
      expect(user.role).toBe('admin')
    })

    it('should return 401 when not authenticated', async () => {
      mockAuth.mockResolvedValue(null)

      const result = await requireAdmin()
      
      expect(result).toBeInstanceOf(NextResponse)
      const response = result as NextResponse
      expect(response.status).toBe(401)
    })

    it('should return 403 when user is not admin', async () => {
      mockAuth.mockResolvedValue({
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'user',
        },
        expires: 'future-date',
      })

      const result = await requireAdmin()
      
      expect(result).toBeInstanceOf(NextResponse)
      const response = result as NextResponse
      expect(response.status).toBe(403)
    })
  })

  describe('Response Factory Functions', () => {
    describe('unauthorizedResponse', () => {
      it('should return 401 with default message', () => {
        const response = unauthorizedResponse()
        
        expect(response).toBeInstanceOf(NextResponse)
        expect(response.status).toBe(401)
      })

      it('should return 401 with custom message', () => {
        const response = unauthorizedResponse('Custom unauthorized message')
        
        expect(response.status).toBe(401)
      })

      it('should include error and message in body', async () => {
        const response = unauthorizedResponse('Test message')
        const body = await response.json()
        
        expect(body.error).toBe('No autorizado')
        expect(body.message).toBe('Test message')
      })
    })

    describe('forbiddenResponse', () => {
      it('should return 403 with default message', () => {
        const response = forbiddenResponse()
        
        expect(response).toBeInstanceOf(NextResponse)
        expect(response.status).toBe(403)
      })

      it('should return 403 with custom message', () => {
        const response = forbiddenResponse('Custom forbidden message')
        
        expect(response.status).toBe(403)
      })

      it('should include error and message in body', async () => {
        const response = forbiddenResponse('Test message')
        const body = await response.json()
        
        expect(body.error).toBe('Acceso denegado')
        expect(body.message).toBe('Test message')
      })
    })

    describe('badRequestResponse', () => {
      it('should return 400', () => {
        const response = badRequestResponse('Invalid input')
        
        expect(response).toBeInstanceOf(NextResponse)
        expect(response.status).toBe(400)
      })

      it('should include error message in body', async () => {
        const response = badRequestResponse('Missing field')
        const body = await response.json()
        
        expect(body.error).toBe('Solicitud inválida')
        expect(body.message).toBe('Missing field')
      })
    })

    describe('serverErrorResponse', () => {
      it('should return 500 with default message', () => {
        const response = serverErrorResponse()
        
        expect(response).toBeInstanceOf(NextResponse)
        expect(response.status).toBe(500)
      })

      it('should return 500 with custom message', () => {
        const response = serverErrorResponse('Database error')
        
        expect(response.status).toBe(500)
      })

      it('should include error and message in body', async () => {
        const response = serverErrorResponse('Internal error')
        const body = await response.json()
        
        expect(body.error).toBe('Error del servidor')
        expect(body.message).toBe('Internal error')
      })
    })
  })
})
