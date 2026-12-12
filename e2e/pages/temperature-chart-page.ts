import { Locator, Page } from '@playwright/test';

export class TemperatureChartPage {
  readonly heading: Locator;
  readonly dateField: Locator;
  readonly previousDayButton: Locator;
  readonly nextDayButton: Locator;
  readonly chart: Locator;
  readonly calendar: Locator;
  readonly todayButton: Locator;

  constructor(page: Page) {
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { name: 'Temperature Chart' });
    this.dateField = main.getByRole('combobox', { name: 'Date' });
    this.previousDayButton = main.getByRole('button', { name: 'Previous Date' });
    this.nextDayButton = main.getByRole('button', { name: 'Next Date' });
    this.chart = main.locator('#chart-canvas canvas').first();
    this.calendar = page.getByRole('listbox');
    this.todayButton = this.calendar.getByRole('button', { name: 'Today' });
  }

  async goToPreviousDay(): Promise<void> {
    await this.previousDayButton.click();
  }

  async goToNextDay(): Promise<void> {
    await this.nextDayButton.click();
  }

  async typeDate(value: string): Promise<void> {
    await this.dateField.fill(value);
  }

  async pickDate(date: Date): Promise<void> {
    await this.dateField.click();
    await this.calendar.getByText(String(date.getDate()), { exact: true }).click();
  }

  async pickToday(): Promise<void> {
    await this.dateField.click();
    await this.todayButton.click();
  }
}
