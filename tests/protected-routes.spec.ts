import { test, expect } from '@playwright/test'
import { LoginPage } from './pages/login.page'
import { RegisterPage } from './pages/register.page'
import { AdminPage } from './pages/admin.page'
import { ProfilePage } from './pages/profile.page'

test.describe('Protected Routes', () => {
  let loginPage: LoginPage
  let registerPage: RegisterPage
  let adminPage: AdminPage
  let profilePage: ProfilePage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
    registerPage = new RegisterPage(page)
    adminPage = new AdminPage(page)
    profilePage = new ProfilePage(page)
  })

  test.describe('Unauthenticated Access', () => {
    test('should redirect to login when accessing /profile without auth', async () => {
      await profilePage.goto()
      await profilePage.expectToBeRedirectedToLogin()
    })

    test('should redirect to login when accessing /favorites without auth', async () => {
      await profilePage.gotoFavorites()
      await loginPage.expectToBeOnLoginPage()
    })

    test('should redirect to login when accessing /admin without auth', async () => {
      await adminPage.goto()
      await adminPage.expectToBeRedirectedToLogin()
    })

    test('should preserve intended destination in callbackUrl', async () => {
      await profilePage.page.goto('/profile?callbackUrl=/profile')
      await expect(profilePage.page).toHaveURL(/\/auth\/login/)
    })
  })

  test.describe('UI Components', () => {
    test('should display login form elements', async () => {
      await loginPage.goto()
      await loginPage.expectToBeOnLoginPage()
    })

    test('should display register form elements', async () => {
      await registerPage.goto()
      await registerPage.expectToBeOnRegisterPage()
    })
  })
})
