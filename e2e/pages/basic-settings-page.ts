import { Locator, Page } from '@playwright/test';

export type DisplayUnit = 'Celcius' | 'Farenheit' | 'Kelvin';

export class BasicSettingsPage {
  readonly heading: Locator;
  readonly timeZoneField: Locator;
  readonly unitField: Locator;
  readonly saveButton: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { name: 'Basic Settings' });
    this.timeZoneField = main.getByRole('combobox', { name: 'Timezone' });
    this.unitField = main.locator('app-unit-selector').getByRole('combobox');
    this.saveButton = main.getByRole('button', { name: 'Save' });
  }

  async selectTimeZone(name: string): Promise<void> {
    await this.timeZoneField.click();
    await this.page.getByRole('option', { name, exact: true }).click();
  }

  async selectUnit(unit: DisplayUnit): Promise<void> {
    await this.unitField.click();
    await this.page.getByRole('option', { name: new RegExp(unit) }).click();
  }

  async save(): Promise<void> {
    await this.saveButton.click();
  }
}
