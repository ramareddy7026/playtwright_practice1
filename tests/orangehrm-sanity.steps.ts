import { After, Before, Given, Then, When, setWorldConstructor, World } from '@cucumber/cucumber';
import { chromium, expect, type Browser, type Page } from '@playwright/test';

class OrangeHRMSanityWorld extends World {
  browser?: Browser;
  page?: Page;
  baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');
}

setWorldConstructor(OrangeHRMSanityWorld);

function getPage(world: OrangeHRMSanityWorld): Page {
  if (!world.page) {
    throw new Error('Playwright page is not initialized.');
  }
  return world.page;
}

function getCredentials(world: OrangeHRMSanityWorld): { username: string; password: string } {
  const isPublicDemo = world.baseUrl === 'https://opensource-demo.orangehrmlive.com';
  const username = process.env.ORANGEHRM_USERNAME ?? (isPublicDemo ? 'Admin' : undefined);
  const password = process.env.ORANGEHRM_PASSWORD ?? (isPublicDemo ? 'admin123' : undefined);

  if (!username || !password) {
    throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD for OrangeHRM scenarios.');
  }

  return { username, password };
}

Before(async function (this: OrangeHRMSanityWorld) {
  this.browser = await chromium.launch({ headless: true });
  this.page = await this.browser.newPage();
});

After(async function (this: OrangeHRMSanityWorld) {
  await this.browser?.close();
});

Given('I have a fresh browser session', async function (this: OrangeHRMSanityWorld) {
  getPage(this);
});

Given('I have valid administrator credentials', async function (this: OrangeHRMSanityWorld) {
  getCredentials(this);
});

When('I sign in to OrangeHRM', async function (this: OrangeHRMSanityWorld) {
  const page = getPage(this);
  const { username, password } = getCredentials(this);

  await page.goto(`${this.baseUrl}/web/index.php/auth/login`, { waitUntil: 'commit' });
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
});

Then('I should see the Dashboard', async function (this: OrangeHRMSanityWorld) {
  await expect(getPage(this).getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});

Then('the sidepanel should show Admin, PIM, Leave, and Dashboard', async function (this: OrangeHRMSanityWorld) {
  const page = getPage(this);
  await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'PIM' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leave' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Dashboard' })).toBeVisible();
});

When('I open PIM', async function (this: OrangeHRMSanityWorld) {
  await getPage(this).getByRole('link', { name: 'PIM' }).click();
});

Then('I should see the Employee Information page', async function (this: OrangeHRMSanityWorld) {
  await expect(getPage(this).getByRole('heading', { name: 'Employee Information' })).toBeVisible();
});

When('I open Leave', async function (this: OrangeHRMSanityWorld) {
  await getPage(this).getByRole('link', { name: 'Leave' }).click();
});

Then('I should see the Leave List page', async function (this: OrangeHRMSanityWorld) {
  await expect(getPage(this).getByRole('heading', { name: 'Leave List' })).toBeVisible();
});

When('I open Admin', async function (this: OrangeHRMSanityWorld) {
  await getPage(this).getByRole('link', { name: 'Admin' }).click();
});

Then('I should see the System Users page', async function (this: OrangeHRMSanityWorld) {
  await expect(getPage(this).getByRole('heading', { name: 'System Users' })).toBeVisible();
});

When('I sign out', async function (this: OrangeHRMSanityWorld) {
  const page = getPage(this);
  await page.locator('.oxd-userdropdown-tab').click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
});

Then('I should be returned to the login page', async function (this: OrangeHRMSanityWorld) {
  await expect(getPage(this).getByRole('heading', { name: 'Login' })).toBeVisible();
});
