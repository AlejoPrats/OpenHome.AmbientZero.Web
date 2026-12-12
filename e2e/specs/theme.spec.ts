import { Page } from '@playwright/test';

import { expect, test } from '../support/test';
import { SiteLayout } from '../pages/site-layout';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

const backgroundColor = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.querySelector('tui-root')!)
      .getPropertyValue('--tui-background-base')
      .trim(),
  );

test.describe('Theme', () => {
  test.describe('when no theme was picked', () => {
    test('should follow a dark operating system theme', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/');

      await expect.poll(() => backgroundColor(page)).toBe('#222');
    });

    test('should follow a light operating system theme', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto('/');

      await expect.poll(() => backgroundColor(page)).toBe('#fff');
    });
  });

  test('should switch to the dark theme', async ({ page }) => {
    const layout = new SiteLayout(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await layout.selectTheme('Dark');

    await expect.poll(() => backgroundColor(page)).toBe('#222');
  });

  test('should remember the picked theme after a reload', async ({ page }) => {
    const layout = new SiteLayout(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await layout.selectTheme('Dark');

    await page.reload();

    await expect.poll(() => backgroundColor(page)).toBe('#222');
  });

  test('should draw the chart in light colors when the system theme is light', async ({ page }) => {
    const layout = new SiteLayout(page);
    const chartPage = new TemperatureChartPage(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await layout.goToSection('Temperature Chart');

    const backgroundAlphaOnceDrawn = () =>
      chartPage.chart.evaluate((canvas: HTMLCanvasElement) => {
        const context = canvas.getContext('2d')!;
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        const drawn = pixels.some((value, index) => index % 4 === 3 && value > 0);
        const [, , , alpha] = context.getImageData(5, 5, 1, 1).data;
        return drawn ? alpha : undefined;
      });

    await expect.poll(backgroundAlphaOnceDrawn).toBe(0);
  });
});
