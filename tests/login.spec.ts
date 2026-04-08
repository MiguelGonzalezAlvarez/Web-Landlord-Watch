import { test, expect } from '@playwright/test'
import { LoginPage } from './pages/login.page'

test.describe('Login Page', () => {
  let loginPage: LoginPage

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page)
  })

  test('should display login form', async () => {
    await loginPage.goto()
    await loginPage.expectToBeOnLoginPage()
  })

  test('should show register link', async () => {
    await loginPage.goto()
    await expect(loginPage.registerLink).toBeVisible()
    await expect(loginPage.page.getByText('¿No tienes cuenta?')).toBeVisible()
  })

  test('should navigate to register page', async () => {
    await loginPage.goto()
    await loginPage.clickRegisterLink()
    await loginPage.expectRedirectedToRegister()
  })

  test('should have a submit button', async () => {
    await loginPage.goto()
    await expect(loginPage.submitButton).toBeVisible()
  })

  test('should have email and password inputs', async () => {
    await loginPage.goto()
    await expect(loginPage.emailInput).toBeVisible()
    await expect(loginPage.passwordInput).toBeVisible()
  })

  test('should have proper input types', async ({ page }) => {
    await loginPage.goto()
    await expect(page.getByLabel('Correo electrónico')).toHaveAttribute('type', 'email')
    await expect(page.getByLabel('Contraseña')).toHaveAttribute('type', 'password')
  })
})
