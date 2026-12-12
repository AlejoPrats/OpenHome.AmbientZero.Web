import { expect, test } from '../support/test';
import { SiteLayout } from '../pages/site-layout';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

const requestDate = (date: Date) => date.toLocaleDateString('en-EN');
const fieldDate = (date: Date) =>
  [date.getDate(), date.getMonth() + 1]
    .map((value) => String(value).padStart(2, '0'))
    .concat(String(date.getFullYear()))
    .join('.');
const shiftDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

test.describe('Temperature chart', () => {
  let today: Date;

  test.beforeEach(async ({ page }) => {
    const layout = new SiteLayout(page);
    today = new Date();
    await page.goto('/');
    await layout.goToSection('Temperature Chart');
  });

  test('should show the chart for today', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);

    await expect(chartPage.dateField).toHaveValue(fieldDate(today));
    await expect(chartPage.chart).toBeVisible();
    expect(api.callsTo('GET', '/AmbientTemperature')[0].query.get('dateTime')).toBe(
      requestDate(today),
    );
  });

  test('should label the date buttons', async ({ page }) => {
    const chartPage = new TemperatureChartPage(page);

    await expect(chartPage.previousDayButton).toHaveAccessibleName('Previous Date');
    await expect(chartPage.nextDayButton).toHaveAccessibleName('Next Date');
  });

  test('should load the previous day', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);
    const yesterday = shiftDays(today, -1);

    await chartPage.goToPreviousDay();

    await expect(chartPage.dateField).toHaveValue(fieldDate(yesterday));
    await expect
      .poll(() => api.callsTo('GET', '/AmbientTemperature').at(-1)?.query.get('dateTime'))
      .toBe(requestDate(yesterday));
  });

  test('should load the next day', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);
    const tomorrow = shiftDays(today, 1);

    await chartPage.goToNextDay();

    await expect(chartPage.dateField).toHaveValue(fieldDate(tomorrow));
    await expect
      .poll(() => api.callsTo('GET', '/AmbientTemperature').at(-1)?.query.get('dateTime'))
      .toBe(requestDate(tomorrow));
  });

  test('should load a date typed in the date field', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);
    const typedDate = shiftDays(today, -10);

    await chartPage.typeDate(fieldDate(typedDate));

    await expect(chartPage.dateField).toHaveValue(fieldDate(typedDate));
    await expect
      .poll(() => api.callsTo('GET', '/AmbientTemperature').at(-1)?.query.get('dateTime'))
      .toBe(requestDate(typedDate));
  });

  test('should load a day picked in the calendar', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);
    const pickedDate = new Date(today.getFullYear(), today.getMonth(), 15);

    await chartPage.pickDate(pickedDate);

    await expect(chartPage.dateField).toHaveValue(fieldDate(pickedDate));
    await expect
      .poll(() => api.callsTo('GET', '/AmbientTemperature').at(-1)?.query.get('dateTime'))
      .toBe(requestDate(pickedDate));
  });

  test('should go back to today from the calendar', async ({ api, page }) => {
    const chartPage = new TemperatureChartPage(page);
    await chartPage.goToPreviousDay();
    await expect(chartPage.dateField).toHaveValue(fieldDate(shiftDays(today, -1)));

    await chartPage.pickToday();

    await expect(chartPage.dateField).toHaveValue(fieldDate(today));
    await expect
      .poll(() => api.callsTo('GET', '/AmbientTemperature').at(-1)?.query.get('dateTime'))
      .toBe(requestDate(today));
  });
});
