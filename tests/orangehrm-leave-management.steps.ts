import { After, Before, Given, Then, When, setWorldConstructor, World } from '@cucumber/cucumber';
import { chromium, type Browser, type Page } from '@playwright/test';
import { OrangeHRMLeavePage, type LeaveRequest } from './orangehrm-leave-management.pom';

class OrangeHRMLeaveWorld extends World {
  browser?: Browser;
  page?: Page;
  leavePage?: OrangeHRMLeavePage;
  leaveRequest: LeaveRequest = {
    leaveType: process.env.ORANGEHRM_LEAVE_TYPE ?? 'CAN - FMLA',
    fromDate: futureDate(1),
    toDate: futureDate(2),
    comment: `Scenario leave ${Date.now()}`,
  };
}

setWorldConstructor(OrangeHRMLeaveWorld);

function futureDate(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

function getLeavePage(world: OrangeHRMLeaveWorld): OrangeHRMLeavePage {
  if (!world.leavePage) {
    throw new Error('OrangeHRM Leave page object is not initialized.');
  }
  return world.leavePage;
}

function employeeCredentials(): { username: string; password: string } {
  const isPublicDemo = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com') === 'https://opensource-demo.orangehrmlive.com';
  const username = process.env.ORANGEHRM_EMPLOYEE_USERNAME ?? (isPublicDemo ? 'Admin' : undefined);
  const password = process.env.ORANGEHRM_EMPLOYEE_PASSWORD ?? (isPublicDemo ? 'admin123' : undefined);

  if (!username || !password) {
    throw new Error('Set ORANGEHRM_EMPLOYEE_USERNAME and ORANGEHRM_EMPLOYEE_PASSWORD for Leave scenarios.');
  }

  return { username, password };
}

Before(async function (this: OrangeHRMLeaveWorld) {
  this.browser = await chromium.launch({ headless: true });
  this.page = await this.browser.newPage();
  this.leavePage = new OrangeHRMLeavePage(this.page);
});

After(async function (this: OrangeHRMLeaveWorld) {
  await this.browser?.close();
});

Given('I am signed in as an employee', async function (this: OrangeHRMLeaveWorld) {
  const { username, password } = employeeCredentials();
  await getLeavePage(this).signInAsEmployee(username, password);
});

Given('I am on the Leave area', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).openLeaveArea();
});

Given('a leave type is available for my account', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).openApplyLeave();
});

When('I submit a leave request with valid dates and a comment', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).applyForLeave(this.leaveRequest);
});

Then('the leave request should be saved', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectLeaveSaved();
});

Then('the request should appear in my leave list', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectLeaveVisibleInList();
});

When('I submit a leave request without required fields', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).submitMissingRequiredDetails();
});

Then('required-field validation should be displayed', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectRequiredValidation();
});

Then('no leave request should be created', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectNoLeaveCreated();
});

When('I submit a leave request whose end date is before its start date', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).submitInvalidDateRange({
    ...this.leaveRequest,
    fromDate: futureDate(2),
    toDate: futureDate(1),
  });
});

Then('an invalid date-range error should be displayed', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectInvalidDateRange();
});

Then('the request should not be saved', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectRequestNotSaved();
});

Given('I have a pending leave request', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).applyForLeave(this.leaveRequest);
  await getLeavePage(this).expectLeaveSaved();
});

When('I cancel that request', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).cancelPendingLeave();
});

Then('the request should no longer be pending', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectNoPendingRequest();
});

Then('a cancellation confirmation should be displayed', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectCancellationConfirmed();
});

Given('I have submitted leave requests with different statuses', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).openMyLeave();
});

When('I open my leave list', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).openMyLeave();
});

Then('each request should show its current status', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectLeaveStatuses();
});

Then('I should be able to distinguish pending, approved, and rejected requests', async function (this: OrangeHRMLeaveWorld) {
  await getLeavePage(this).expectLeaveStatuses();
});
