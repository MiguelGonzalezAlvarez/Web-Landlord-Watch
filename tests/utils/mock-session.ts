import { vi } from 'vitest'
import { Session } from 'next-auth'

export const mockUser = {
  id: 'user-1',
  name: 'Test User',
  email: 'test@example.com',
  image: null,
  role: 'user' as const,
}

export const mockAdminUser = {
  id: 'admin-1',
  name: 'Admin User',
  email: 'admin@example.com',
  image: null,
  role: 'admin' as const,
}

export function createMockSession(user: typeof mockUser = mockUser): Session {
  return {
    user: {
      ...user,
      id: user.id,
    },
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  }
}

export function createMockSessionNull(): null {
  return null
}

export function getSessionMock(session: Session | null = createMockSession()) {
  return vi.fn().mockResolvedValue(session)
}
