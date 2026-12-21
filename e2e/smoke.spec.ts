import { expect, test } from '@playwright/test'

test('public menu excludes hidden products and has no staff login link', async ({ page }) => {
  await page.goto('/menu')
  await expect(page.getByText('Iced Americano')).toBeVisible()
  await expect(page.getByText('Out of Stock')).toBeVisible()
  await expect(page.getByText('Seasonal Cold Brew (Draft)')).toHaveCount(0)
  await expect(page.locator('a[href*="/staff/login"]')).toHaveCount(0)
})

test('staff login works and blocks access to owner-only menu management', async ({ page }) => {
  await page.goto('/staff/login')
  await page.getByLabel('Email').fill('staff@wegs.local')
  await page.getByLabel('Password').fill('staff123')
  await page.getByRole('button', { name: 'Sign In' }).click()

  await expect(page).toHaveURL(/\/staff\/dashboard/)
  await page.goto('/staff/menu')
  await expect(page).toHaveURL(/\/staff\/dashboard/)
})

test('POS cash sale navigates to receipt and deducts ingredient stock', async ({ page }) => {
  await page.goto('/staff/login')
  await page.getByLabel('Email').fill('owner@wegs.local')
  await page.getByLabel('Password').fill('owner123')
  await page.getByRole('button', { name: 'Sign In' }).click()

  await page.goto('/staff/inventory')
  await expect(page.getByText('1800 g')).toBeVisible()

  await page.goto('/staff/pos')
  await page.getByRole('button', { name: /Iced Americano/ }).click()
  await page.getByRole('button', { name: 'Exact' }).click()
  await page.getByRole('button', { name: 'Place Order' }).click()

  await expect(page).toHaveURL(/\/staff\/orders\/.+\/receipt/)
  await expect(page.getByText('Iced Americano')).toBeVisible()

  await page.goto('/staff/inventory')
  await expect(page.getByText('1782 g')).toBeVisible()
})
