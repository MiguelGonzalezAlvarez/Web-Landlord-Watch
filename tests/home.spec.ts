import { test, expect } from '@playwright/test'
import { HomePage } from './pages/home.page'

test.describe('Home Page', () => {
  let homePage: HomePage

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page)
  })

  test('should display the header with app name', async ({ page }) => {
    await homePage.goto()
    await expect(page.getByRole('heading', { name: 'Landlord Watch', exact: true })).toBeVisible()
  })

  test('should show statistics cards', async ({ page }) => {
    await homePage.goto()
    await expect(page.getByText('Total propiedades')).toBeVisible()
    await expect(page.getByText('Alquiler medio')).toBeVisible()
    await expect(page.getByText('Volumen compras')).toBeVisible()
  })

  test('should display page title', async ({ page }) => {
    await homePage.goto()
    await expect(page).toHaveTitle(/Landlord Watch/i)
  })
})
