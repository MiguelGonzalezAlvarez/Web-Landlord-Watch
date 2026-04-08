import { test, expect } from '@playwright/test'
import { ProfilePage } from './pages/profile.page'

test.describe('Profile Page', () => {
  let profilePage: ProfilePage

  test.beforeEach(async ({ page }) => {
    profilePage = new ProfilePage(page)
  })

  test('should redirect to login when not authenticated', async () => {
    await profilePage.goto()
    await profilePage.expectToBeRedirectedToLogin()
  })
})

test.describe('Favorites Page', () => {
  let profilePage: ProfilePage

  test.beforeEach(async ({ page }) => {
    profilePage = new ProfilePage(page)
  })

  test('should redirect to login when not authenticated', async () => {
    await profilePage.gotoFavorites()
    await expect(profilePage.page).toHaveURL(/\/auth\/login/)
  })
})
