import { Locator, Page } from '@playwright/test';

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

  const destinations: { section: Section; path: RegExp; heading: (page: Page) => Locator }[] = [
    {
      section: 'Temperature Chart',
      path: /\/chart$/,
      heading: (page) => new TemperatureChartPage(page).heading,
    },
    { section: 'Sensors', path: /\/list$/, heading: (page) => new SensorListPage(page).heading },
    {
      section: 'Basic Settings',
      path: /\/settings$/,
      heading: (page) => new BasicSettingsPage(page).heading,
    },
  ];

  for (const { section, path, heading } of destinations) {
    test(`should open ${section}`, async ({ page }) => {
      const layout = new SiteLayout(page);

      await layout.goToSection(section);

      await expect(page).toHaveURL(path);
      await expect(heading(page)).toBeVisible();
      await expect(layout.breadcrumbs.getByText(section, { exact: true })).toBeVisible();
    });
  }
});
