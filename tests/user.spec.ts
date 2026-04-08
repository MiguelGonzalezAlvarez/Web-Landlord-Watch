import { test, expect } from '@playwright/test'

test.describe('Profile Page', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/profile')
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 10000 })
  })
})

test.describe('Favorites Page', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/favorites')
    await expect(page).toHaveURL(/\/auth\/login/, { timeout: 10000 })
  })
})
