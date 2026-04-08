import { test, expect } from '@playwright/test'
import { LoginPage } from './pages/login.page'
import { RegisterPage } from './pages/register.page'

test.describe('Authentication Flows', () => {
  let loginPage: LoginPage
  let registerPage: RegisterPage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
    registerPage = new RegisterPage(page)
  })

  test.describe('UI Navigation', () => {
    test('should navigate from login to register', async () => {
      await loginPage.goto()
      await loginPage.clickRegisterLink()
      await loginPage.expectRedirectedToRegister()
    })

    test('should navigate from register to login', async () => {
      await registerPage.goto()
      await registerPage.clickLoginLink()
      await registerPage.expectRedirectedToLogin()
    })
  })

  test.describe('Form Validation UI', () => {
    test('should show required fields in register form', async ({ page }) => {
      await registerPage.goto()
      const requiredFields = await page.locator('input:required').count()
      expect(requiredFields).toBeGreaterThan(0)
    })

    test('should have name input in register form', async () => {
      await registerPage.goto()
      await expect(registerPage.nameInput).toBeVisible()
    })

    test('should have email input in register form', async () => {
      await registerPage.goto()
      await expect(registerPage.emailInput).toBeVisible()
    })

    test('should have password input in register form', async () => {
      await registerPage.goto()
      await expect(registerPage.passwordInput).toBeVisible()
    })

    test('should have confirm password input in register form', async () => {
      await registerPage.goto()
      await expect(registerPage.confirmPasswordInput).toBeVisible()
    })
  })

  test.describe('Login Form UI', () => {
    test('should have email input in login form', async () => {
      await loginPage.goto()
      await expect(loginPage.emailInput).toBeVisible()
    })

    test('should have password input in login form', async () => {
      await loginPage.goto()
      await expect(loginPage.passwordInput).toBeVisible()
    })

    test('should have submit button in login form', async () => {
      await loginPage.goto()
      await expect(loginPage.submitButton).toBeVisible()
    })

    test('should show register link in login form', async () => {
      await loginPage.goto()
      await expect(loginPage.registerLink).toBeVisible()
    })
  })
})
