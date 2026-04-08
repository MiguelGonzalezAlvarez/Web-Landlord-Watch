import { Page, Locator, expect } from '@playwright/test'

export class ProfilePage {
  readonly page: Page
  readonly pageTitle: Locator
  readonly userName: Locator
  readonly userEmail: Locator
  readonly loadingSpinner: Locator
  readonly logoutButton: Locator

  constructor(page: Page) {
    this.page = page
    this.pageTitle = page.getByRole('heading', { name: /perfil|profile/i }).or(
      page.getByText(/mi cuenta|i18n\.profile/)
    )
    this.userName = page.locator('[class*="profile"] [class*="name"], [data-testid="user-name"]')
    this.userEmail = page.locator('[class*="profile"] [class*="email"], [data-testid="user-email"]')
    this.loadingSpinner = page.locator('[class*="animate-spin"]')
    this.logoutButton = page.getByRole('button', { name: /cerrar sesión|sign out|logout/i })
  }

  async goto(): Promise<void> {
    await this.page.goto('/profile')
  }

  async gotoFavorites(): Promise<void> {
    await this.page.goto('/favorites')
  }

  async expectToBeOnProfilePage(): Promise<void> {
    await expect(this.page).toHaveURL('/profile')
    await expect(this.pageTitle).toBeVisible({ timeout: 10000 })
  }

  async expectToBeOnFavoritesPage(): Promise<void> {
    await expect(this.page).toHaveURL('/favorites')
  }

  async expectToBeRedirectedToLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/)
  }

  async expectLoadingState(): Promise<void> {
    await expect(this.loadingSpinner).toBeVisible()
  }

  async expectUserInfo(name: string, email: string): Promise<void> {
    if (name) {
      await expect(this.page.getByText(name)).toBeVisible()
    }
    if (email) {
      await expect(this.page.getByText(email)).toBeVisible()
    }
  }

  async logout(): Promise<void> {
    await this.logoutButton.click()
  }

  async expectToBeLoggedOut(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/)
  }
}
