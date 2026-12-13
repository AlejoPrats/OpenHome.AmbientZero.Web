import { expect, test } from '../support/test';
import { SensorListPage } from '../pages/sensor-list-page';
import { SiteLayout } from '../pages/site-layout';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

test.describe('Mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test.beforeEach(async ({ page }) => {
    const layout = new SiteLayout(page);
    await page.goto('/');
    await layout.openMenu();
  });

  test.describe('Temperature chart', () => {
    test.beforeEach(async ({ page }) => {
      const layout = new SiteLayout(page);
      await layout.goToSection('Temperature Chart');
    });

    test('should keep the date controls on screen', async ({ page }) => {
      const chartPage = new TemperatureChartPage(page);

      await expect(chartPage.previousDayButton).toBeInViewport({ ratio: 1 });
      await expect(chartPage.dateField).toBeInViewport({ ratio: 1 });
      await expect(chartPage.nextDayButton).toBeInViewport({ ratio: 1 });
    });
  });

  test.describe('Sensor list', () => {
    test.beforeEach(async ({ page }) => {
      const layout = new SiteLayout(page);
      const sensorList = new SensorListPage(page);
      await layout.goToSection('Sensors');
      await expect(sensorList.rows.first()).toBeVisible();
    });

    test('should scroll the table instead of squeezing it', async ({ page }) => {
      const sensorList = new SensorListPage(page);

      const nameCell = sensorList.rows.first().getByRole('cell').first();

      expect((await nameCell.boundingBox())!.width).toBeGreaterThan(80);
    });
  });
});
