import { expect, test } from '../support/test';
import { Section, SiteLayout } from '../pages/site-layout';
import { BasicSettingsPage } from '../pages/basic-settings-page';
import { SensorListPage } from '../pages/sensor-list-page';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  const sections: Section[] = [
    'Temperature Chart',
    'Sensors',
    'Basic Settings',
    'Advanced Settings',
  ];

  for (const section of sections) {
    test(`should show ${section} in the navigation`, async ({ page }) => {
      const layout = new SiteLayout(page);

      await expect(layout.sectionLink(section)).toBeVisible();
    });
  }

  test('should open the temperature chart', async ({ page }) => {
    const layout = new SiteLayout(page);
    const chartPage = new TemperatureChartPage(page);
    await layout.goToSection('Temperature Chart');

    await expect(page).toHaveURL(/\/chart$/);
    await expect(chartPage.heading).toBeVisible();
  });

  test('should open the sensor list', async ({ page }) => {
    const layout = new SiteLayout(page);
    const sensorList = new SensorListPage(page);
    await layout.goToSection('Sensors');

    await expect(page).toHaveURL(/\/list$/);
    await expect(sensorList.heading).toBeVisible();
  });

  test('should open the basic settings', async ({ page }) => {
    const layout = new SiteLayout(page);
    const settings = new BasicSettingsPage(page);
    await layout.goToSection('Basic Settings');

    await expect(page).toHaveURL(/\/settings$/);
    await expect(settings.heading).toBeVisible();
  });

  test('should show the current page in the breadcrumbs', async ({ page }) => {
    const layout = new SiteLayout(page);
    await layout.goToSection('Sensors');

    await expect(layout.breadcrumbs.getByText('Sensors', { exact: true })).toBeVisible();
  });
});
