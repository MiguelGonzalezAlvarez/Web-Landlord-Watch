import { Page, Locator, expect } from '@playwright/test'

export class HomePage {
  readonly page: Page
  readonly mapContainer: Locator
  readonly header: Locator
  readonly loginButton: Locator
  readonly registerButton: Locator
  readonly userMenu: Locator

  constructor(page: Page) {
    this.page = page
    this.mapContainer = page.locator('[class*="map"], #map, [data-testid="map"]')
    this.header = page.locator('header, nav')
    this.loginButton = page.getByRole('link', { name: /iniciar sesión|login/i }).or(
      page.getByRole('button', { name: /iniciar sesión|login/i })
    )
    this.registerButton = page.getByRole('link', { name: /registr|register/i })
    this.userMenu = page.locator('[aria-label*="menú"], [aria-label*="menu"], button:has-text("User"), button:has-text("Usuario")')
  }

  async goto(): Promise<void> {
    await this.page.goto('/')
  }

  async expectToBeOnHomePage(): Promise<void> {
    await expect(this.page).toHaveURL('/')
    await expect(this.mapContainer.first()).toBeVisible({ timeout: 15000 })
  }

  async expectMapToBeVisible(): Promise<void> {
    await expect(this.mapContainer.first()).toBeVisible({ timeout: 15000 })
  }

  async expectUserMenuVisible(): Promise<void> {
    await expect(this.userMenu.first()).toBeVisible({ timeout: 5000 })
  }

  async expectUserMenuHidden(): Promise<void> {
    await expect(this.loginButton.or(this.registerButton).first()).toBeVisible({ timeout: 5000 })
  }

  async clickLogin(): Promise<void> {
    const loginLink = this.loginButton.first()
    if (await loginLink.isVisible()) {
      await loginLink.click()
    }
  }

  async clickRegister(): Promise<void> {
    await this.registerButton.first().click()
  }

  async expectAuthenticatedAs(): Promise<void> {
    await this.expectUserMenuVisible()
  }

  async logout(): Promise<void> {
    await this.userMenu.first().click()
    const logoutOption = this.page.getByRole('menuitem', { name: /cerrar sesión|sign out|logout/i })
    if (await logoutOption.isVisible({ timeout: 2000 }).catch(() => false)) {
      await logoutOption.click()
    }
  }
}
