import { test } from '@playwright/test'
import { AdminPage } from './pages/admin.page'

test.describe('Admin Page', () => {
  let adminPage: AdminPage

  test.beforeEach(async ({ page }) => {
    adminPage = new AdminPage(page)
  })

  test('should redirect to login when not authenticated', async () => {
    await adminPage.goto()
    await adminPage.expectToBeRedirectedToLogin()
  })
})
