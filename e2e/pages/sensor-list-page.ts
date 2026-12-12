import { Locator, Page } from '@playwright/test';

export class SensorListPage {
  readonly heading: Locator;
  readonly rows: Locator;
  readonly table: Locator;
  readonly displayOptionsButton: Locator;
  readonly rawBatteryOption: Locator;
  readonly hiddenSensorsOption: Locator;
  readonly deleteConfirmation: Locator;

  constructor(page: Page) {
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { name: 'Sensors' });
    this.rows = main.locator('#sensor-info-row');
    this.table = main.locator('.table-scroll');
    this.displayOptionsButton = main.getByRole('button', { name: 'Sensor Display Options' });
    this.rawBatteryOption = page.getByRole('option', { name: 'Show Raw Battery Readings' }).first();
    this.hiddenSensorsOption = page.getByRole('option', { name: 'Show Hidden Sensors' });
    this.deleteConfirmation = page
      .getByRole('dialog')
      .filter({ hasText: 'Are you sure you want to delete this sensor?' });
  }

  row(name: string): Locator {
    return this.rows.filter({ hasText: name });
  }

  async openDisplayOptions(): Promise<void> {
    await this.displayOptionsButton.click();
  }

  async showRawBatteryReadings(): Promise<void> {
    await this.openDisplayOptions();
    await this.rawBatteryOption.click();
  }

  async hide(name: string): Promise<void> {
    await this.row(name).locator('#sensor-hide').click();
  }

  async edit(name: string): Promise<void> {
    await this.row(name).locator('#sensor-edit').click();
  }

  async delete(name: string): Promise<void> {
    await this.row(name).locator('#sensor-delete').click();
  }

  async answerDeleteConfirmation(confirm: boolean): Promise<void> {
    await this.deleteConfirmation
      .getByRole('button', { name: confirm ? 'Yes' : 'No', exact: true })
      .click();
  }
}
