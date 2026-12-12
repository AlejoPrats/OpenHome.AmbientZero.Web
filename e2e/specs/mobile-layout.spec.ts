import { expect, test } from '../support/test';
import { SensorListPage } from '../pages/sensor-list-page';
import { SiteLayout } from '../pages/site-layout';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

test.describe('Mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('should keep the chart date controls on screen', async ({ page }) => {
    const layout = new SiteLayout(page);
    const chartPage = new TemperatureChartPage(page);
    await page.goto('/');
    await layout.openMenu();
    await layout.goToSection('Temperature Chart');

    await expect(chartPage.previousDayButton).toBeInViewport({ ratio: 1 });
    await expect(chartPage.dateField).toBeInViewport({ ratio: 1 });
    await expect(chartPage.nextDayButton).toBeInViewport({ ratio: 1 });
  });

  test('should scroll the sensor table instead of squeezing it', async ({ page }) => {
    const layout = new SiteLayout(page);
    const sensorList = new SensorListPage(page);
    await page.goto('/');
    await layout.openMenu();
    await layout.goToSection('Sensors');
    await expect(sensorList.rows.first()).toBeVisible();

    const nameCell = sensorList.rows.first().locator('#sensor-name');
    expect((await nameCell.boundingBox())!.width).toBeGreaterThan(80);
  });
});
