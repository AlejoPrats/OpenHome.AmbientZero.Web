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

const transparent = 0;
const opaque = 255;

const chartBackgroundAlpha = (page: Page) =>
  new TemperatureChartPage(page).chart.evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d')!;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const drawn = pixels.some((value, index) => index % 4 === 3 && value > 0);
    const [, , , alpha] = context.getImageData(5, 5, 1, 1).data;
    return drawn ? alpha : undefined;
  });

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

  test.describe('Temperature chart', () => {
    const systemThemes = [
      { colorScheme: 'light', background: transparent },
      { colorScheme: 'dark', background: opaque },
    ] as const;

    for (const { colorScheme, background } of systemThemes) {
      test(`should follow a ${colorScheme} operating system theme when no theme was picked`, async ({
        page,
      }) => {
        const layout = new SiteLayout(page);
        await page.emulateMedia({ colorScheme });
        await page.goto('/');

        await layout.goToSection('Temperature Chart');

        await expect.poll(() => chartBackgroundAlpha(page)).toBe(background);
      });
    }

    const pickedThemes = [
      { theme: 'Light', colorScheme: 'dark', background: transparent },
      { theme: 'Dark', colorScheme: 'light', background: opaque },
    ] as const;

    for (const { theme, colorScheme, background } of pickedThemes) {
      test(`should follow the ${theme} theme picked over a ${colorScheme} operating system theme`, async ({
        page,
      }) => {
        const layout = new SiteLayout(page);
        await page.emulateMedia({ colorScheme });
        await page.goto('/');
        await layout.selectTheme(theme);

        await layout.goToSection('Temperature Chart');

        await expect.poll(() => chartBackgroundAlpha(page)).toBe(background);
      });
    }
  });
});
