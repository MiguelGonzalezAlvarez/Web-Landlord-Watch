import { NextResponse } from 'next/server'
import { auth } from '@/auth/auth'

export type UserRole = 'user' | 'admin'

export type AuthUser = {
  id: string
  email: string
  name: string | null
  role: UserRole
}

export type AuthResult =
  | { authenticated: true; user: AuthUser }
  | { authenticated: false; user: null }

export async function getSession(): Promise<AuthResult> {
  const session = await auth()
  
  if (!session?.user) {
    return { authenticated: false, user: null }
  }

  return {
    authenticated: true,
    user: {
      id: session.user.id as string,
      email: session.user.email as string,
      name: session.user.name as string | null,
      role: (session.user.role as UserRole) || 'user',
    },
  }
}

export async function requireAuth(): Promise<NextResponse | AuthUser> {
  const result = await getSession()
  
  if (!result.authenticated) {
    return NextResponse.json(
      { error: 'No autorizado', message: 'Debes iniciar sesión para acceder a este recurso' },
      { status: 401 }
    )
  }

  return result.user
}

export async function requireAdmin(): Promise<NextResponse | AuthUser> {
  const result = await getSession()
  
  if (!result.authenticated) {
    return NextResponse.json(
      { error: 'No autorizado', message: 'Debes iniciar sesión para acceder a este recurso' },
      { status: 401 }
    )
  }

  if (result.user.role !== 'admin') {
    return NextResponse.json(
      { error: 'Acceso denegado', message: 'Se requiere rol de administrador' },
      { status: 403 }
    )
  }

  return result.user
}

export function unauthorizedResponse(message = 'No autorizado') {
  return NextResponse.json(
    { error: 'No autorizado', message },
    { status: 401 }
  )
}

export function forbiddenResponse(message = 'Acceso denegado') {
  return NextResponse.json(
    { error: 'Acceso denegado', message },
    { status: 403 }
  )
}

export function badRequestResponse(message: string) {
  return NextResponse.json(
    { error: 'Solicitud inválida', message },
    { status: 400 }
  )
}

export function serverErrorResponse(message = 'Error interno del servidor') {
  return NextResponse.json(
    { error: 'Error del servidor', message },
    { status: 500 }
  )
}
