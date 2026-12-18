import { Locator, Page } from '@playwright/test';

export class SensorDetailPage {
  readonly renameButton: Locator;
  readonly renameDialog: Locator;
  readonly applyButton: Locator;
  readonly cancelButton: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.renameButton = main.getByRole('button', { name: 'Rename' });
    this.renameDialog = page.getByRole('dialog');
    this.applyButton = main.getByRole('button', { name: 'Apply Changes' });
    this.cancelButton = main.getByRole('button', { name: 'Cancel' });
  }

  deviceName(name: string): Locator {
    return this.page.getByRole('main').getByText(`Device Name: ${name}`);
  }

  async rename(name: string): Promise<void> {
    await this.renameButton.click();
    await this.renameDialog.getByRole('textbox').fill(name);
    await this.renameDialog.getByRole('button', { name: 'Save' }).click();
  }

  async applyChanges(): Promise<void> {
    await this.applyButton.click();
  }
}
