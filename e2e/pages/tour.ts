import { Locator, Page } from '@playwright/test';

export class Tour {
  readonly popover: Locator;
  readonly title: Locator;
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly skipButton: Locator;
  readonly skipConfirmation: Locator;

  constructor(page: Page) {
    this.popover = page.locator('.driver-popover');
    this.title = this.popover.locator('.driver-popover-title');
    this.nextButton = this.popover.getByRole('button', { name: 'Next' });
    this.backButton = this.popover.getByRole('button', { name: 'Back' });
    this.skipButton = this.popover.getByRole('button', { name: 'Skip Tour' });
    this.skipConfirmation = page.getByRole('dialog').filter({ hasText: 'Skip Tour?' });
  }

  async skip(confirm: boolean): Promise<void> {
    await this.skipButton.click();
    await this.skipConfirmation.getByRole('button', { name: confirm ? 'Yes' : 'No' }).click();
  }
}
