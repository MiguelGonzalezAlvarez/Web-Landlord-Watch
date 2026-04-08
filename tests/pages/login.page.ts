import { Page, Locator, expect } from '@playwright/test'

export class LoginPage {
  readonly page: Page
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly submitButton: Locator
  readonly registerLink: Locator
  readonly errorMessage: Locator
  readonly loadingSpinner: Locator

  constructor(page: Page) {
    this.page = page
    this.emailInput = page.getByLabel('Correo electrónico')
    this.passwordInput = page.getByLabel('Contraseña')
    this.submitButton = page.getByRole('button', { name: 'Iniciar sesión' })
    this.registerLink = page.getByRole('link', { name: 'Regístrate' })
    this.errorMessage = page.locator('text=/Credenciales inválidas|Error al iniciar/i')
    this.loadingSpinner = page.locator('[class*="animate-spin"]')
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/login')
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectToBeOnLoginPage(): Promise<void> {
    await expect(this.page.getByText('Landlord Watch')).toBeVisible()
    await expect(this.emailInput).toBeVisible()
    await expect(this.passwordInput).toBeVisible()
  }

  async expectErrorMessage(message?: string): Promise<void> {
    if (message) {
      await expect(this.page.getByText(message)).toBeVisible()
    } else {
      await expect(this.errorMessage).toBeVisible()
    }
  }

  async expectNoErrorMessage(): Promise<void> {
    await expect(this.errorMessage).not.toBeVisible()
  }

  async expectLoadingState(): Promise<void> {
    await expect(this.loadingSpinner).toBeVisible()
    await expect(this.submitButton).toBeDisabled()
  }

  async clickRegisterLink(): Promise<void> {
    await this.registerLink.click()
  }

  async expectRedirectedToRegister(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/register/)
  }
}
