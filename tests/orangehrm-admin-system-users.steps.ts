import { After, Before, Given, Then, When, setWorldConstructor, World } from '@cucumber/cucumber';
import { chromium, expect, type Browser, type Page } from '@playwright/test';

class OrangeHRMWorld extends World {
  browser?: Browser;
  page?: Page;
  baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');
  scenarioUsername = `scenario_${Date.now()}`;
  scenarioEmployeeName = `ScenarioEmployee${Date.now()}`;
  scenarioEmployeeId = String(Date.now());
  rejectedUsername = `rejected_${Date.now()}`;
  employeeCreated = false;
  userCreated = false;
}

setWorldConstructor(OrangeHRMWorld);

function getPage(world: OrangeHRMWorld): Page {
  if (!world.page) {
    throw new Error('Playwright page is not initialized.');
  }
  return world.page;
}

async function signInAsAdmin(world: OrangeHRMWorld): Promise<void> {
  const page = getPage(world);
  const isPublicDemo = world.baseUrl === 'https://opensource-demo.orangehrmlive.com';
  const username = process.env.ORANGEHRM_USERNAME ?? (isPublicDemo ? 'Admin' : undefined);
  const password = process.env.ORANGEHRM_PASSWORD ?? (isPublicDemo ? 'admin123' : undefined);

  if (!username || !password) {
    throw new Error('Set ORANGEHRM_USERNAME and ORANGEHRM_PASSWORD for OrangeHRM scenarios.');
  }

  await page.goto(`${world.baseUrl}/web/index.php/auth/login`, { waitUntil: 'commit' });
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

async function openSystemUsers(world: OrangeHRMWorld): Promise<void> {
  const page = getPage(world);
  await page.getByRole('link', { name: 'Admin' }).click();
  await expect(page.getByRole('heading', { name: 'System Users' })).toBeVisible();
}

async function openAddUser(world: OrangeHRMWorld): Promise<void> {
  await openSystemUsers(world);
  await getPage(world).getByRole('button', { name: 'Add' }).click();
  await expect(getPage(world).getByRole('heading', { name: 'Add User' })).toBeVisible();
}

async function selectOption(page: Page, index: number, optionName: string): Promise<void> {
  await page.locator('.oxd-select-wrapper').nth(index).click();
  await page.getByRole('option', { name: optionName, exact: true }).click();
}

async function createScenarioEmployee(world: OrangeHRMWorld): Promise<void> {
  if (world.employeeCreated) {
    return;
  }

  const page = getPage(world);
  await page.getByRole('link', { name: 'PIM' }).click();
  await page.getByRole('link', { name: 'Add Employee' }).click();
  await page.getByRole('textbox', { name: 'First Name' }).fill(world.scenarioEmployeeName);
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Scenario');
  await page.getByRole('textbox', { name: 'Employee Id' }).fill(world.scenarioEmployeeId);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();
  world.employeeCreated = true;
}

async function createScenarioUser(world: OrangeHRMWorld): Promise<void> {
  if (world.userCreated) {
    return;
  }

  await createScenarioEmployee(world);
  await openAddUser(world);
  const page = getPage(world);

  await selectOption(page, 0, 'ESS');
  await page.locator('input[placeholder="Type for hints..."]').fill(world.scenarioEmployeeName);
  await page.getByText(world.scenarioEmployeeName, { exact: true }).last().click();
  await selectOption(page, 1, 'Enabled');
  await page.locator('input[name="username"]').fill(world.scenarioUsername);
  await page.locator('input[name="password"]').fill('Scenario123!');
  await page.locator('input[name="confirmPassword"]').fill('Scenario123!');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Successfully Saved')).toBeVisible();
  world.userCreated = true;
}

async function searchExactUser(world: OrangeHRMWorld, username: string): Promise<void> {
  await openSystemUsers(world);
  const page = getPage(world);
  const usernameFilter = page.locator('div.oxd-input-group:has(label:text-is("Username")) input');
  await usernameFilter.fill(username);
  await page.getByRole('button', { name: 'Search' }).click();
}

async function expectUserRow(world: OrangeHRMWorld, username: string): Promise<void> {
  const row = getPage(world).getByRole('row', { name: new RegExp(username) });
  await expect(row).toHaveCount(1);
  await expect(row).toBeVisible();
}

Before(async function (this: OrangeHRMWorld) {
  this.browser = await chromium.launch({ headless: true });
  this.page = await this.browser.newPage();
});

After(async function (this: OrangeHRMWorld) {
  await this.browser?.close();
});

Given('I am signed in as an administrator', async function (this: OrangeHRMWorld) {
  await signInAsAdmin(this);
});

Given('I am on the Admin System Users page', async function (this: OrangeHRMWorld) {
  await openSystemUsers(this);
});

Given('a scenario-owned user exists', async function (this: OrangeHRMWorld) {
  await createScenarioUser(this);
});

Given('a scenario-owned employee exists', async function (this: OrangeHRMWorld) {
  await createScenarioEmployee(this);
});

Given('a scenario-owned enabled user exists', async function (this: OrangeHRMWorld) {
  await createScenarioUser(this);
});

When('I search for the exact username', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
});

Then('only that user should be displayed', async function (this: OrangeHRMWorld) {
  await expectUserRow(this, this.scenarioUsername);
});

When('I reset the search filters', async function (this: OrangeHRMWorld) {
  await getPage(this).getByRole('button', { name: 'Reset' }).click();
});

Then('the default user list should be restored', async function (this: OrangeHRMWorld) {
  const usernameFilter = getPage(this).locator('div.oxd-input-group:has(label:text-is("Username")) input');
  await expect(usernameFilter).toHaveValue('');
});

When('I create an enabled ESS user linked to that employee', async function (this: OrangeHRMWorld) {
  await createScenarioUser(this);
});

Then('the user should be saved with the ESS role and enabled status', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await expect(row).toContainText('ESS');
  await expect(row).toContainText('Enabled');
});

Then('the same employee should be linked to the user', async function (this: OrangeHRMWorld) {
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await expect(row).toContainText(this.scenarioEmployeeName);
});

When('I submit an incomplete Add User form', async function (this: OrangeHRMWorld) {
  await openAddUser(this);
  await getPage(this).getByRole('button', { name: 'Save' }).click();
});

Then('required-field errors should be displayed', async function (this: OrangeHRMWorld) {
  await expect(getPage(this).locator('.oxd-input-field-error-message')).toHaveCount(6);
});

Then('no user should be created', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.rejectedUsername);
  await expect(getPage(this).getByText('No Records Found', { exact: true })).toBeVisible();
});

When('I submit a valid form with an existing username', async function (this: OrangeHRMWorld) {
  await createScenarioEmployee(this);
  await openAddUser(this);
  const page = getPage(this);
  await selectOption(page, 0, 'ESS');
  await page.locator('input[placeholder="Type for hints..."]').fill(this.scenarioEmployeeName);
  await page.getByText(this.scenarioEmployeeName, { exact: true }).last().click();
  await selectOption(page, 1, 'Enabled');
  await page.locator('input[name="username"]').fill('Admin');
  await page.locator('input[name="password"]').fill('Scenario123!');
  await page.locator('input[name="confirmPassword"]').fill('Scenario123!');
  await page.getByRole('button', { name: 'Save' }).click();
});

Then('a duplicate-username error should be displayed', async function (this: OrangeHRMWorld) {
  await expect(getPage(this).getByText('Already exists', { exact: false })).toBeVisible();
});

Then('the existing user should remain unchanged', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, 'Admin');
  await expectUserRow(this, 'Admin');
});

When('I disable that user and save the change', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  const page = getPage(this);
  const row = page.getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await row.getByRole('button', { name: 'Edit' }).click();
  await selectOption(page, 1, 'Disabled');
  await page.getByRole('button', { name: 'Save' }).click();
});

Then('the user should remain linked to the same employee', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await expect(row).toContainText(this.scenarioEmployeeName);
});

Then('the disabled status should be visible after reopening the user', async function (this: OrangeHRMWorld) {
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await expect(row).toContainText('Disabled');
});

When('I start deletion and cancel the confirmation', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await row.getByRole('button', { name: 'Delete' }).click();
  await getPage(this).getByRole('button', { name: 'Cancel' }).click();
});

Then('the user should remain in the list', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  await expectUserRow(this, this.scenarioUsername);
});

When('I delete and confirm the same user', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  const row = getPage(this).getByRole('row', { name: new RegExp(this.scenarioUsername) });
  await row.getByRole('button', { name: 'Delete' }).click();
  await getPage(this).getByRole('button', { name: 'Yes, Delete' }).click();
});

Then('the user should no longer appear in an exact search', async function (this: OrangeHRMWorld) {
  await searchExactUser(this, this.scenarioUsername);
  await expect(getPage(this).getByText('No Records Found', { exact: true })).toBeVisible();
});
