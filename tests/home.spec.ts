import { test, expect } from '@playwright/test'

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should display the header with app name', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Landlord Watch', exact: true })).toBeVisible()
  })

  test('should show statistics cards', async ({ page }) => {
    await expect(page.getByText('Total propiedades')).toBeVisible()
    await expect(page.getByText('Alquiler medio')).toBeVisible()
    await expect(page.getByText('Volumen compras')).toBeVisible()
  })

  test('should show the map', async ({ page }) => {
    await expect(page.getByText('Mapa de propiedades')).toBeVisible()
  })

  test('should show alert zones section', async ({ page }) => {
    await expect(page.getByText('Zonas en alerta', { exact: true })).toBeVisible()
  })

  test('should show city summary', async ({ page }) => {
    await expect(page.getByText('Resumen por ciudad')).toBeVisible()
  })

  test('should display analysis section', async ({ page }) => {
    await expect(page.getByText('Análisis de Mercado')).toBeVisible()
  })

  test('should show Spain + Portugal badge', async ({ page }) => {
    await expect(page.getByText('España + Portugal')).toBeVisible()
  })

  test('should have footer with disclaimer', async ({ page }) => {
    await expect(page.getByText('Datos de demostración')).toBeVisible()
  })
})
