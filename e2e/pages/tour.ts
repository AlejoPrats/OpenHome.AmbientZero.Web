import { Locator, Page } from '@playwright/test';

export class Tour {
  readonly popover: Locator;
  readonly title: Locator;
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly skipButton: Locator;
  readonly skipConfirmation: Locator;

  constructor(private readonly page: Page) {
    this.popover = page.locator('.driver-popover');
    this.title = this.popover.locator('.driver-popover-title');
    this.nextButton = this.popover.getByRole('button', { name: 'Next' });
    this.backButton = this.popover.getByRole('button', { name: 'Back' });
    this.skipButton = this.popover.getByRole('button', { name: 'Skip Tour' });
    this.skipConfirmation = page.getByRole('dialog').filter({ hasText: 'Skip Tour?' });
  }

  async choose(option: string): Promise<void> {
    await this.popover.getByRole('combobox').click();
    await this.page.getByRole('option', { name: option }).click();
    await this.nextButton.click();
  }

  async setPassword(password: string): Promise<void> {
    await this.popover.getByLabel('Type your password').fill(password);
    await this.popover.getByLabel('Confirm your password').fill(password);
    await this.nextButton.click();
  }

  async skip(answer: 'Yes' | 'No'): Promise<void> {
    await this.skipButton.click();
    await this.skipConfirmation.getByRole('button', { name: answer }).click();
  }
}
