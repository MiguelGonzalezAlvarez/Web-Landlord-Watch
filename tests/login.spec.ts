import { test, expect } from '@playwright/test'

test.describe('Login Page', () => {
  test('should display login form', async ({ page }) => {
    await page.goto('/auth/login')
    
    await expect(page.getByText('Landlord Watch')).toBeVisible()
    await expect(page.getByLabel('Correo electrónico')).toBeVisible()
    await expect(page.getByLabel('Contraseña')).toBeVisible()
  })

  test('should show register link', async ({ page }) => {
    await page.goto('/auth/login')
    
    await expect(page.getByText('¿No tienes cuenta?')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Regístrate' })).toBeVisible()
  })

  test('should navigate to register page', async ({ page }) => {
    await page.goto('/auth/login')
    
    await page.getByRole('link', { name: 'Regístrate' }).click()
    await expect(page).toHaveURL(/\/auth\/register/)
  })

  test('should have a submit button', async ({ page }) => {
    await page.goto('/auth/login')
    
    await expect(page.getByRole('button', { name: 'Iniciar sesión' })).toBeVisible()
  })
})
