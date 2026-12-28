import { expect, test } from '@playwright/test';

const baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');

function getCredentials(): { username: string; password: string } {
  const isPublicDemo = baseUrl === 'https://opensource-demo.orangehrmlive.com';
  const username = process.env.ORANGEHRM_USERNAME ?? (isPublicDemo ? 'Admin' : undefined);
  const password = process.env.ORANGEHRM_PASSWORD ?? (isPublicDemo ? 'admin123' : undefined);

  if (!username || !password) {
    throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD to run the OrangeHRM sanity test.');
  }

  return { username, password };
}

test('Verify core administrator flows are reachable', async ({ page }) => {
  const { username, password } = getCredentials();

  await page.goto(`${baseUrl}/web/index.php/auth/login`, { waitUntil: 'commit' });
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'PIM' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leave' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();

  await page.getByRole('link', { name: 'PIM' }).click();
  await expect(page.getByRole('heading', { name: 'Employee Information' })).toBeVisible();

  await page.getByRole('link', { name: 'Leave' }).click();
  await expect(page.getByRole('heading', { name: 'Leave List' })).toBeVisible();

  await page.getByRole('link', { name: 'Admin' }).click();
  await expect(page.getByRole('heading', { name: 'System Users' })).toBeVisible();

  await page.locator('.oxd-userdropdown-tab').click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
});
