import { expect, test } from '@playwright/test';
import { ApiMocks } from 'mocks/api-data';

import { SensorListPage } from '../pages/sensor-list-page';
import { SiteLayout } from '../pages/site-layout';
import { Tour } from '../pages/tour';

test.describe('Demo', () => {
  test('should open on the onboarding setup on the first visit', async ({ page }) => {
    await page.goto('/');

    await expect(new Tour(page).title).toHaveText('Welcome to AmbientZero');
  });

  test.describe('after the setup', () => {
    let sensorName: string;

    test.beforeEach(async ({ page }) => {
      [{ deviceVirtualName: sensorName }] = ApiMocks.sensorList() as {
        deviceVirtualName: string;
      }[];
      await page.addInitScript(() => {
        if (!localStorage.getItem('demo_backend')) {
          localStorage.setItem(
            'demo_backend',
            JSON.stringify({
              onboarding: { isSetupPending: false, isApplicationTourPending: false },
            }),
          );
        }
      });
      await page.goto('/#/list');
      const sensorList = new SensorListPage(page);
      await sensorList.delete(sensorName);
      await sensorList.answerDeleteConfirmation('Yes');
      await expect(sensorList.row(sensorName)).toBeHidden();
    });

    test('should keep a change after a reload', async ({ page }) => {
      await page.reload();

      const sensorList = new SensorListPage(page);
      await expect(sensorList.rows).toHaveCount(ApiMocks.sensorList().length - 1);
      await expect(sensorList.row(sensorName)).toBeHidden();
    });

    test('should bring back the sample data when reset', async ({ page }) => {
      await page.getByRole('button', { name: 'Reset demo' }).click();
      await new SiteLayout(page).goToSection('Sensors');

      await expect(new SensorListPage(page).row(sensorName)).toBeVisible();
    });
  });
});
