/**
 * Authentication utilities for API routes
 * @packageDocumentation
 */
import { NextResponse } from 'next/server'
import { auth } from '@/auth/auth'

/**
 * User roles in the application
 */
export type UserRole = 'user' | 'admin'

/**
 * Authenticated user object
 */
export type AuthUser = {
  id: string
  email: string
  name: string | null
  role: UserRole
}

/**
 * Result of session check
 */
export type AuthResult =
  | { authenticated: true; user: AuthUser }
  | { authenticated: false; user: null }

/**
 * Get current session and return authentication status
 * @returns Promise resolving to AuthResult with user info or null
 */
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

/**
 * Require admin role for API routes
 * @returns AuthUser if authenticated as admin, NextResponse with 401/403 error otherwise
 */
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

/**
 * Create unauthorized (401) JSON response
 * @param message - Error message to return
 * @returns NextResponse with 401 status
 */
export function unauthorizedResponse(message = 'No autorizado') {
  return NextResponse.json(
    { error: 'No autorizado', message },
    { status: 401 }
  )
}

/**
 * Create forbidden (403) JSON response
 * @param message - Error message to return
 * @returns NextResponse with 403 status
 */
export function forbiddenResponse(message = 'Acceso denegado') {
  return NextResponse.json(
    { error: 'Acceso denegado', message },
    { status: 403 }
  )
}

/**
 * Create bad request (400) JSON response
 * @param message - Error message to return
 * @returns NextResponse with 400 status
 */
export function badRequestResponse(message: string) {
  return NextResponse.json(
    { error: 'Solicitud inválida', message },
    { status: 400 }
  )
}

/**
 * Create server error (500) JSON response
 * @param message - Error message to return
 * @returns NextResponse with 500 status
 */
export function serverErrorResponse(message = 'Error interno del servidor') {
  return NextResponse.json(
    { error: 'Error del servidor', message },
    { status: 500 }
  )
}
