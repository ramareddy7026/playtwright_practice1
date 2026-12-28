import { expect, type Page } from '@playwright/test';

export type LeaveRequest = {
  leaveType: string;
  fromDate: string;
  toDate: string;
  comment: string;
};

export class OrangeHRMLeavePage {
  constructor(private readonly page: Page) {}

  async signInAsEmployee(username: string, password: string): Promise<void> {
    const baseUrl = (process.env.ORANGEHRM_BASE_URL ?? 'https://opensource-demo.orangehrmlive.com').replace(/\/$/, '');
    await this.page.goto(`${baseUrl}/web/index.php/auth/login`, { waitUntil: 'commit' });
    await this.page.locator('input[name="username"]').fill(username);
    await this.page.locator('input[name="password"]').fill(password);
    await this.page.getByRole('button', { name: 'Login' }).click();
    await expect(this.page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  }

  async openLeaveArea(): Promise<void> {
    await this.page.getByRole('link', { name: 'Leave' }).click();
    await expect(this.page.getByRole('heading', { name: 'Leave' })).toBeVisible();
  }

  async openApplyLeave(): Promise<void> {
    await this.page.getByRole('link', { name: 'Apply' }).click();
    await expect(this.page.getByRole('heading', { name: 'Apply Leave' })).toBeVisible();
  }

  async openMyLeave(): Promise<void> {
    await this.page.getByRole('link', { name: 'My Leave' }).click();
    await expect(this.page.getByRole('heading', { name: 'My Leave' })).toBeVisible();
  }

  async applyForLeave(request: LeaveRequest): Promise<void> {
    await this.openApplyLeave();
    await this.selectOption(0, request.leaveType);
    await this.page.locator('input[name="fromDate"]').fill(request.fromDate);
    await this.page.locator('input[name="toDate"]').fill(request.toDate);
    await this.page.locator('textarea[name="comment"]').fill(request.comment);
    await this.page.getByRole('button', { name: 'Apply' }).click();
  }

  async submitMissingRequiredDetails(): Promise<void> {
    await this.openApplyLeave();
    await this.page.getByRole('button', { name: 'Apply' }).click();
  }

  async submitInvalidDateRange(request: LeaveRequest): Promise<void> {
    await this.openApplyLeave();
    await this.selectOption(0, request.leaveType);
    await this.page.locator('input[name="fromDate"]').fill(request.fromDate);
    await this.page.locator('input[name="toDate"]').fill(request.toDate);
    await this.page.getByRole('button', { name: 'Apply' }).click();
  }

  async cancelPendingLeave(): Promise<void> {
    await this.openMyLeave();
    const pendingRow = this.page.getByRole('row', { name: /Pending/i });
    await expect(pendingRow.first()).toBeVisible();
    await pendingRow.first().getByRole('button', { name: 'Cancel' }).click();
    await this.page.getByRole('button', { name: 'Yes, Cancel' }).click();
  }

  async expectLeaveSaved(): Promise<void> {
    await expect(this.page.getByText('Successfully Saved')).toBeVisible();
  }

  async expectLeaveVisibleInList(): Promise<void> {
    await this.openMyLeave();
    await expect(this.page.getByRole('row', { name: /Pending/i }).first()).toBeVisible();
  }

  async expectRequiredValidation(): Promise<void> {
    await expect(this.page.locator('.oxd-input-field-error-message').filter({ hasText: /Required/i })).not.toHaveCount(0);
  }

  async expectNoLeaveCreated(): Promise<void> {
    await this.openMyLeave();
    await expect(this.page.getByText('No Records Found', { exact: true })).toBeVisible();
  }

  async expectInvalidDateRange(): Promise<void> {
    await expect(this.page.getByText(/From date should be before|invalid date range/i)).toBeVisible();
  }

  async expectRequestNotSaved(): Promise<void> {
    await this.openMyLeave();
    await expect(this.page.getByText('No Records Found', { exact: true })).toBeVisible();
  }

  async expectCancellationConfirmed(): Promise<void> {
    await expect(this.page.getByText(/cancelled/i)).toBeVisible();
  }

  async expectNoPendingRequest(): Promise<void> {
    await this.openMyLeave();
    await expect(this.page.getByRole('row', { name: /Pending/i })).toHaveCount(0);
  }

  async expectLeaveStatuses(): Promise<void> {
    await expect(this.page.getByText('Pending', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Approved', { exact: true }).first()).toBeVisible();
    await expect(this.page.getByText('Rejected', { exact: true }).first()).toBeVisible();
  }

  private async selectOption(index: number, optionName: string): Promise<void> {
    await this.page.locator('.oxd-select-wrapper').nth(index).click();
    await this.page.getByRole('option', { name: optionName, exact: true }).click();
  }
}
