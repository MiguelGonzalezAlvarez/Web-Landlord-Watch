import { test, expect } from '@playwright/test'

test.describe('Admin Page', () => {
  test('should display admin panel header', async ({ page }) => {
    await page.goto('/admin')
    
    await expect(page.getByText('Panel de Administración')).toBeVisible()
    await expect(page.getByText('Gestión de zonas reportadas')).toBeVisible()
  })

  test('should show statistics cards', async ({ page }) => {
    await page.goto('/admin')
    
    await expect(page.getByText('Total')).toBeVisible()
    await expect(page.getByText('Pendientes')).toBeVisible()
    await expect(page.getByText('Aprobados')).toBeVisible()
    await expect(page.getByText('Rechazados')).toBeVisible()
  })

  test('should show report zone button', async ({ page }) => {
    await page.goto('/admin')
    
    await expect(page.getByRole('button', { name: /reportar/i })).toBeVisible()
  })

  test('should show recent reports section', async ({ page }) => {
    await page.goto('/admin')
    
    await expect(page.getByText('Reportes Recientes')).toBeVisible()
    await expect(page.getByText('Zonas reportadas por la comunidad')).toBeVisible()
  })
})
