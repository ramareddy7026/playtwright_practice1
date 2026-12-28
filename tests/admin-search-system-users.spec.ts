import { test, expect } from '@playwright/test';

const baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');

async function signInAsAdmin(page: import('@playwright/test').Page) {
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
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

test.describe('Admin — System User Management', () => {
  test('Search and reset System Users by username, role, employee, and status', async ({ page }) => {
    // 1. Sign in as Admin and open Admin > User Management.
    await signInAsAdmin(page);
    await page.getByRole('link', { name: 'Admin' }).click();
    await expect(page.getByRole('heading', { name: 'System Users' })).toBeVisible();

    // 2. Search by exact username Admin and verify its role, employee, and status.
    const usernameFilter = page.locator('div.oxd-input-group:has(label:text-is("Username")) input');
    await usernameFilter.fill('Admin');
    await page.getByRole('button', { name: 'Search' }).click();
    const adminRow = page.getByRole('row', { name: /Admin Admin .* Doe Enabled/ });
    await expect(adminRow).toHaveCount(1);
    await expect(adminRow).toBeVisible();

    // 3. Search for a distinctive nonexistent username.
    await usernameFilter.fill('no-such-user-regression-20261216');
    await page.getByRole('button', { name: 'Search' }).click();
    await expect(
      page.locator('.orangehrm-paper-container').getByText('No Records Found', { exact: true })
    ).toBeVisible();

    // 4. Reset the filters and verify the default list is restored.
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect(usernameFilter).toHaveValue('');
    await expect(adminRow).toBeVisible();
  });
});