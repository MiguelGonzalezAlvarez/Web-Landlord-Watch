import { test, expect } from '@playwright/test'
import { RegisterPage } from './pages/register.page'

test.describe('Register Page', () => {
  let registerPage: RegisterPage

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page)
  })

  test('should display registration form', async () => {
    await registerPage.goto()
    await registerPage.expectToBeOnRegisterPage()
  })

  test('should show login link', async () => {
    await registerPage.goto()
    await expect(registerPage.loginLink).toBeVisible()
    await expect(registerPage.page.getByText('¿Ya tienes cuenta?')).toBeVisible()
  })

  test('should navigate to login page', async () => {
    await registerPage.goto()
    await registerPage.clickLoginLink()
    await registerPage.expectRedirectedToLogin()
  })

  test('should have all required form fields', async () => {
    await registerPage.goto()
    await expect(registerPage.nameInput).toBeVisible()
    await expect(registerPage.emailInput).toBeVisible()
    await expect(registerPage.passwordInput).toBeVisible()
    await expect(registerPage.confirmPasswordInput).toBeVisible()
  })

  test('should have proper input types', async ({ page }) => {
    await registerPage.goto()
    await expect(page.getByLabel('Nombre')).toHaveAttribute('type', 'text')
    await expect(page.getByLabel('Correo electrónico')).toHaveAttribute('type', 'email')
    await expect(page.getByRole('textbox', { name: 'Contraseña' }).first()).toHaveAttribute('type', 'password')
  })

  test('should have submit button', async () => {
    await registerPage.goto()
    await expect(registerPage.submitButton).toBeVisible()
  })
})
