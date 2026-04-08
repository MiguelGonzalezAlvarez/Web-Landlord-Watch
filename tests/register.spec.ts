import { test, expect } from '@playwright/test'

test.describe('Register Page', () => {
  test('should display registration form', async ({ page }) => {
    await page.goto('/auth/register')
    
    await expect(page.getByText('Crear cuenta').first()).toBeVisible()
    await expect(page.getByLabel('Nombre')).toBeVisible()
    await expect(page.getByLabel('Correo electrónico')).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Contraseña' }).first()).toBeVisible()
  })

  test('should show login link', async ({ page }) => {
    await page.goto('/auth/register')
    
    await expect(page.getByText('¿Ya tienes cuenta?')).toBeVisible()
    await expect(page.getByRole('link', { name: 'Inicia sesión' })).toBeVisible()
  })

  test('should navigate to login page', async ({ page }) => {
    await page.goto('/auth/register')
    
    await page.getByRole('link', { name: 'Inicia sesión' }).click()
    await expect(page).toHaveURL(/\/auth\/login/)
  })
})
