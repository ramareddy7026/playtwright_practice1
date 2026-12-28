import { test, expect, type Page } from '@playwright/test';

const baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');

async function signInAsAdmin(page: Page) {
  const isPublicDemo = baseUrl === 'https://opensource-demo.orangehrmlive.com';
  const username = process.env.ORANGEHRM_USERNAME ?? (isPublicDemo ? 'Admin' : undefined);
  const password = process.env.ORANGEHRM_PASSWORD ?? (isPublicDemo ? 'admin123' : undefined);
  if (!username || !password) {
    throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD to run OrangeHRM regression tests.');
  }

  await page.goto(`${baseUrl}/web/index.php/auth/login`, { waitUntil: 'commit' });
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('Dashboard').first()).toBeVisible();
}

test.describe('PIM — Employee Management', () => {
  test('Reject missing required employee fields', async ({ page }) => {
    // 1. Sign in as Admin and open PIM > Add Employee.
    await signInAsAdmin(page);
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.getByRole('link', { name: 'Add Employee' }).click();
    await expect(page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();

    // 2. Submit the employee form with First Name and Last Name blank.
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('.oxd-input-field-error-message').filter({ hasText: /^Required$/ })).toHaveCount(2);
    await expect(page).toHaveURL(/\/pim\/addEmployee$/);
    await expect(page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();
  });
});