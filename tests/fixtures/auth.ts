import { Page } from '@playwright/test'

export interface TestUser {
  email: string
  password: string
  name: string
}

export interface AuthState {
  isAuthenticated: boolean
  user?: {
    email: string
    name: string
    role: string
  }
}

export const testUsers = {
  admin: {
    email: 'admin@landlordwatch.test',
    password: 'AdminTest123!',
    name: 'Admin User',
  },
  user: {
    email: 'user@landlordwatch.test',
    password: 'UserTest123!',
    name: 'Regular User',
  },
  newUser: {
    email: `newuser${Date.now()}@landlordwatch.test`,
    password: 'NewUserTest123!',
    name: 'New User',
  },
}

export async function loginUser(page: Page, credentials: { email: string; password: string }): Promise<void> {
  await page.goto('/auth/login')
  
  await page.getByLabel('Correo electrónico').fill(credentials.email)
  await page.getByLabel('Contraseña').fill(credentials.password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  
  await page.waitForURL('/', { timeout: 10000 })
}

export async function logoutUser(page: Page): Promise<void> {
  const userMenu = page.getByTestId('user-menu') || page.locator('[aria-label*="menú"], [aria-label*="menu"]').first()
  
  if (await userMenu.isVisible({ timeout: 2000 }).catch(() => false)) {
    await userMenu.click()
    const logoutButton = page.getByRole('menuitem', { name: /cerrar sesión|sign out|logout/i })
    if (await logoutButton.isVisible({ timeout: 1000 }).catch(() => false)) {
      await logoutButton.click()
    }
  }
  
  await page.goto('/auth/login')
}

export async function registerUser(page: Page, userData: TestUser): Promise<void> {
  await page.goto('/auth/register')
  
  await page.getByLabel('Nombre').fill(userData.name)
  await page.getByLabel('Correo electrónico').fill(userData.email)
  
  const passwordInput = page.getByRole('textbox', { name: 'Contraseña' }).first()
  const confirmPasswordInput = page.getByRole('textbox', { name: 'Confirmar contraseña' })
  
  await passwordInput.fill(userData.password)
  await confirmPasswordInput.fill(userData.password)
  
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  
  await page.waitForURL('/', { timeout: 10000 })
}

export async function getAuthState(page: Page): Promise<AuthState> {
  const response = await page.request.get('/api/auth/session')
  const session = await response.json()
  
  return {
    isAuthenticated: !!session?.user,
    user: session?.user,
  }
}

export async function expectAuthenticated(page: Page): Promise<void> {
  const authState = await getAuthState(page)
  if (!authState.isAuthenticated) {
    throw new Error('Expected user to be authenticated')
  }
}

export async function expectNotAuthenticated(page: Page): Promise<void> {
  const authState = await getAuthState(page)
  if (authState.isAuthenticated) {
    throw new Error('Expected user to not be authenticated')
  }
}

export function generateRandomEmail(): string {
  return `test${Date.now()}@landlordwatch.test`
}

export function generateRandomPassword(length = 12): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%'
  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}
