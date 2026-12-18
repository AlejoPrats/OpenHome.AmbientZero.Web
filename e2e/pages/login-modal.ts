import { Locator, Page } from '@playwright/test';

export class LoginModal {
  readonly dialog: Locator;
  readonly loginButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.dialog = page.getByRole('dialog').filter({ hasText: 'Please Enter Your Credentials' });
    this.loginButton = this.dialog.getByRole('button', { name: 'Login' });
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
  }

  async login(username = 'test-user', password = 'test-password'): Promise<void> {
    await this.dialog.getByLabel('Username').fill(username);
    await this.dialog.getByLabel('Password').fill(password);
    await this.loginButton.click();
  }
}
