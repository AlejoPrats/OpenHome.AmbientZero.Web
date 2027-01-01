import { Locator, Page } from '@playwright/test';

export class SensorListPage {
  readonly heading: Locator;
  readonly rows: Locator;
  readonly table: Locator;
  readonly displayOptionsButton: Locator;
  readonly rawBatteryOption: Locator;
  readonly hiddenSensorsOption: Locator;
  readonly renameDialog: Locator;
  readonly deleteConfirmation: Locator;
  private readonly main: Locator;

  constructor(page: Page) {
    const main = page.getByRole('main');
    this.main = main;
    this.heading = main.getByRole('heading', { name: 'Sensors' });
    this.rows = main.getByRole('row').filter({ has: page.getByRole('button') });
    this.table = main.locator('.table-scroll');
    this.displayOptionsButton = main.getByRole('button', { name: 'Sensor Display Options' });
    this.rawBatteryOption = page.getByRole('option', { name: 'Show Raw Battery Readings' }).first();
    this.hiddenSensorsOption = page.getByRole('option', { name: 'Show Hidden Sensors' });
    this.renameDialog = page.getByRole('dialog');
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
    await this.main.getByRole('button', { name: `Hide ${name}`, exact: true }).click();
  }

  async edit(name: string): Promise<void> {
    await this.main.getByRole('button', { name: `Edit ${name}`, exact: true }).click();
  }

  async rename(name: string, newName: string): Promise<void> {
    await this.row(name).locator('[data-tour="sensor-edit"]').click();
    await this.renameDialog.getByRole('textbox').fill(newName);
    await this.renameDialog.getByRole('button', { name: 'Save' }).click();
  }

  async delete(name: string): Promise<void> {
    await this.main.getByRole('button', { name: `Delete ${name}`, exact: true }).click();
  }

  async answerDeleteConfirmation(answer: 'Yes' | 'No'): Promise<void> {
    await this.deleteConfirmation.getByRole('button', { name: answer, exact: true }).click();
  }
}
