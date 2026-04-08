import { Page, Locator, expect } from '@playwright/test'

export class RegisterPage {
  readonly page: Page
  readonly nameInput: Locator
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly confirmPasswordInput: Locator
  readonly submitButton: Locator
  readonly loginLink: Locator
  readonly errorMessage: Locator
  readonly loadingSpinner: Locator

  constructor(page: Page) {
    this.page = page
    this.nameInput = page.getByLabel('Nombre')
    this.emailInput = page.getByLabel('Correo electrónico')
    this.passwordInput = page.getByRole('textbox', { name: 'Contraseña' }).first()
    this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirmar contraseña' })
    this.submitButton = page.getByRole('button', { name: 'Crear cuenta' })
    this.loginLink = page.getByRole('link', { name: 'Inicia sesión' })
    this.errorMessage = page.locator('[class*="text-destructive"]')
    this.loadingSpinner = page.locator('[class*="animate-spin"]')
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/register')
  }

  async register(name: string, email: string, password: string): Promise<void> {
    await this.nameInput.fill(name)
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.confirmPasswordInput.fill(password)
    await this.submitButton.click()
  }

  async expectToBeOnRegisterPage(): Promise<void> {
    await expect(this.page.getByText('Crear cuenta').first()).toBeVisible()
    await expect(this.nameInput).toBeVisible()
    await expect(this.emailInput).toBeVisible()
    await expect(this.passwordInput).toBeVisible()
  }

  async expectErrorMessage(message?: string): Promise<void> {
    if (message) {
      await expect(this.page.getByText(message)).toBeVisible()
    } else {
      await expect(this.errorMessage.first()).toBeVisible()
    }
  }

  async expectNoErrorMessage(): Promise<void> {
    await expect(this.errorMessage).not.toBeVisible()
  }

  async expectLoadingState(): Promise<void> {
    await expect(this.loadingSpinner).toBeVisible()
    await expect(this.submitButton).toBeDisabled()
  }

  async clickLoginLink(): Promise<void> {
    await this.loginLink.click()
  }

  async expectRedirectedToLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/)
  }
}
