import { Page, Locator, expect } from '@playwright/test'

export class AdminPage {
  readonly page: Page
  readonly pageTitle: Locator
  readonly reportDialog: Locator
  readonly reportButton: Locator
  readonly addressInput: Locator
  readonly cityInput: Locator
  readonly provinceInput: Locator
  readonly latitudeInput: Locator
  readonly longitudeInput: Locator
  readonly descriptionInput: Locator
  readonly submitReportButton: Locator
  readonly reportList: Locator
  readonly stats: Locator
  readonly loadingSpinner: Locator

  constructor(page: Page) {
    this.page = page
    this.pageTitle = page.getByRole('heading', { name: 'Panel de Administración' })
    this.reportButton = page.getByRole('button', { name: /reportar/i })
    this.reportDialog = page.getByRole('dialog')
    this.addressInput = page.getByLabel('Dirección')
    this.cityInput = page.getByLabel('Ciudad')
    this.provinceInput = page.getByLabel('Provincia')
    this.latitudeInput = page.getByLabel('Latitud')
    this.longitudeInput = page.getByLabel('Longitud')
    this.descriptionInput = page.getByLabel(/descripción/i)
    this.submitReportButton = page.getByRole('button', { name: 'Enviar Reporte' })
    this.reportList = page.locator('[class*="border rounded-lg"]')
    this.stats = page.locator('[class*="Card"]')
    this.loadingSpinner = page.locator('[class*="animate-spin"]')
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin')
  }

  async expectToBeOnAdminPage(): Promise<void> {
    await expect(this.page).toHaveURL('/admin')
    await expect(this.pageTitle).toBeVisible({ timeout: 10000 })
  }

  async expectToBeRedirectedToLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/auth\/login/)
  }

  async expectLoadingState(): Promise<void> {
    await expect(this.loadingSpinner).toBeVisible()
  }

  async openReportDialog(): Promise<void> {
    await this.reportButton.click()
    await expect(this.reportDialog).toBeVisible()
  }

  async submitReport(data: {
    address: string
    city: string
    province: string
    latitude: number
    longitude: number
    description?: string
  }): Promise<void> {
    await this.addressInput.fill(data.address)
    await this.cityInput.fill(data.city)
    await this.provinceInput.fill(data.province)
    await this.latitudeInput.fill(String(data.latitude))
    await this.longitudeInput.fill(String(data.longitude))
    if (data.description) {
      await this.descriptionInput.fill(data.description)
    }
    await this.submitReportButton.click()
  }

  async expectReportVisible(address: string): Promise<void> {
    await expect(this.page.getByText(address)).toBeVisible()
  }

  async getReportCount(): Promise<number> {
    return await this.reportList.count()
  }

  async approveReport(address: string): Promise<void> {
    const report = this.page.locator(`text=${address}`).locator('..')
    const approveButton = report.getByRole('button').first()
    await approveButton.click()
  }

  async rejectReport(address: string): Promise<void> {
    const report = this.page.locator(`text=${address}`).locator('..')
    const rejectButton = report.getByRole('button').nth(1)
    await rejectButton.click()
  }

  async expectStatsVisible(): Promise<void> {
    await expect(this.stats.first()).toBeVisible()
    await expect(this.page.getByText('Total')).toBeVisible()
    await expect(this.page.getByText('Pendientes')).toBeVisible()
    await expect(this.page.getByText('Aprobados')).toBeVisible()
    await expect(this.page.getByText('Rechazados')).toBeVisible()
  }
}
