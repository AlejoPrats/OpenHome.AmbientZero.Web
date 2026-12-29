import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS } from 'app/core/components/onboarding/steps/onboarding_advanced_settings_tour_steps';
import { STORAGE_KEYS } from 'app/core/constants/storage-keys.constants';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { ApiMocks } from 'mock-api/api-mocks';
import { expect, test } from '../support/test';
import { LoginModal } from '../pages/login-modal';
import { Tour } from '../pages/tour';
import { SiteLayout } from '../pages/site-layout';
import { SensorListPage } from '../pages/sensor-list-page';

test.describe('Onboarding tour', () => {
  test('should not start when the tour is already done', async ({ page }) => {
    const layout = new SiteLayout(page);
    const tour = new Tour(page);
    await page.goto('/');

    await expect(layout.sectionLink('Sensors')).toBeVisible();
    await expect(tour.popover).toBeHidden();
  });

  test.describe('when the tour is pending', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.goto('/');
    });

    test('should start the tour on the first visit', async ({ page }) => {
      const tour = new Tour(page);
      await expect(tour.popover).toBeVisible();
    });

    test('should point the first step at its sidebar link', async ({ page }) => {
      const layout = new SiteLayout(page);

      await expect(layout.sectionLink('Temperature Chart')).toHaveClass(/driver-active-element/);
    });

    test('should show readable step titles', async ({ page }) => {
      const tour = new Tour(page);

      await expect(tour.title).toHaveText('Temperature Chart');
    });

    test('should move to the next step', async ({ page }) => {
      const tour = new Tour(page);
      const firstTitle = await tour.title.innerText();

      await tour.nextButton.click();

      await expect(tour.title).not.toHaveText(firstTitle);
    });

    test('should end the tour after confirming skip', async ({ api, page }) => {
      const tour = new Tour(page);
      await tour.skip('Yes');

      await expect(tour.popover).toBeHidden();
      await expect
        .poll(() => api.callsTo('PATCH', '/Onboarding/FinishOnboardingTour').length)
        .toBe(1);
    });

    test('should keep the tour on the same step when skip is cancelled', async ({ page }) => {
      const tour = new Tour(page);
      const firstTitle = await tour.title.innerText();
      await tour.nextButton.click();
      await expect(tour.title).not.toHaveText(firstTitle);
      const currentTitle = await tour.title.innerText();

      await tour.skip('No');

      await expect(tour.title).toHaveText(currentTitle);
    });

    test('should not start again after skipping and reloading', async ({ api, page }) => {
      const layout = new SiteLayout(page);
      const tour = new Tour(page);
      await tour.skip('Yes');
      await expect
        .poll(() => api.callsTo('PATCH', '/Onboarding/FinishOnboardingTour').length)
        .toBe(1);
      await expect(tour.popover).toBeHidden();

      await page.reload();

      await expect(layout.sectionLink('Sensors')).toBeVisible();
      await expect(tour.popover).toBeHidden();
    });
  });

  test.describe('when a previous tab was closed in the middle of the tour', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_running', 'true');
        localStorage.setItem('onboarding_step', '1');
      });
      await page.goto('/');
    });

    test('should continue the tour at the saved step', async ({ page }) => {
      const tour = new Tour(page);

      await expect(tour.title).toHaveText('Sensors');
    });
  });

  test.describe('when the tour is skipped on a page with sample data', () => {
    let realSensor: SensorInformationResponse;
    let sampleSensor: SensorInformationResponse;

    test.beforeEach(async ({ api, page }) => {
      realSensor = ApiMocks.sensor({ deviceVirtualName: 'Living room' });
      [, sampleSensor] = ApiMocks.sensors();
      api.sensors = [realSensor];
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_step', '11');
      });
      await page.goto('/');
    });

    test('should go to Home and show the real sensors afterwards', async ({ page }) => {
      const tour = new Tour(page);
      const sensorList = new SensorListPage(page);
      await expect(sensorList.row(sampleSensor.deviceVirtualName!)).toBeVisible();

      await tour.skip('Yes');
      await expect(page).toHaveURL('/');
      await new SiteLayout(page).goToSection('Sensors');

      await expect(sensorList.row(realSensor.deviceVirtualName!)).toBeVisible();
      await expect(sensorList.row(sampleSensor.deviceVirtualName!)).toBeHidden();
    });
  });

  test.describe('when going back to a step on another page', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_step', '25');
      });
      await page.goto('/');
    });

    test('should point the step at its element', async ({ page }) => {
      const tour = new Tour(page);
      await expect(tour.backButton).toBeVisible();

      await tour.backButton.click();

      await expect(page.locator('[data-tour="sensor-delete"]').first()).toHaveClass(
        /driver-active-element/,
      );
    });
  });

  test.describe('when the tour reaches the basic settings', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_step', '24');
      });
      await page.goto('/');
    });

    test('should point at the section link and explain each setting with sample values', async ({
      page,
    }) => {
      const tour = new Tour(page);
      await expect(tour.title).toHaveText('Delete Sensor');

      await tour.nextButton.click();
      await expect(tour.element(TourTarget.NavBasicSettings)).toHaveClass(/driver-active-element/);
      await expect(tour.title).toHaveText('Basic Settings');
      await expect(tour.description).toContainText('basic features');

      await tour.nextButton.click();
      await expect(tour.title).toHaveText('Timezone');
      await expect(tour.description).toContainText('choose your timezone');
      await expect(
        tour.element(TourTarget.BasicSettingsTimeZone).getByRole('combobox'),
      ).not.toHaveValue('');

      await tour.nextButton.click();
      await expect(tour.title).toHaveText('Display unit');
      await expect(tour.description).toContainText('unit used to show temperatures');
      await expect(
        tour.element(TourTarget.BasicSettingsDisplayUnit).getByRole('combobox'),
      ).not.toHaveValue('');

      await tour.nextButton.click();
      await expect(tour.title).toHaveText('Tour');
      await expect(tour.description).toContainText('take this tour again');
    });
  });

  test.describe('when going back from the advanced settings to the basic settings', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_step', '29');
      });
      await page.goto('/');
    });

    test('should show the sample values again', async ({ page }) => {
      const tour = new Tour(page);
      await expect(tour.title).toHaveText('Advanced Settings');

      await tour.backButton.click();

      await expect(tour.title).toHaveText('Tour');
      await expect(
        tour.element(TourTarget.BasicSettingsTimeZone).getByRole('combobox'),
      ).not.toHaveValue('');
    });
  });

  test.describe('when the tour reaches the advanced settings', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(() => {
        localStorage.setItem('onboarding_setup_pending', 'false');
        localStorage.setItem('onboarding_step', '29');
      });
      await page.goto('/');
    });

    test('should point every step at its element, opening its tab, and finish at Home without asking for login', async ({
      page,
    }) => {
      const tour = new Tour(page);
      await expect(tour.element(TourTarget.NavAdvancedSettings)).toHaveClass(
        /driver-active-element/,
      );

      for (const { target } of ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS.slice(1)) {
        const element = tour.element(target!);
        await expect(element).toBeVisible();
        await tour.nextButton.click();
        await expect(element).toHaveClass(/driver-active-element/);
      }
      await tour.finishButton.click();

      await expect(tour.popover).toBeHidden();
      await expect(page).toHaveURL('/');
      await expect(new LoginModal(page).dialog).toBeHidden();
    });
  });

  test.describe('when going back through the advanced settings', () => {
    let previousTargets: TourTarget[];

    test.beforeEach(async ({ api, page }) => {
      const targets = ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS.map(({ target }) => target!);
      previousTargets = targets
        .slice(0, targets.indexOf(TourTarget.AdvancedSettingsSystemTab))
        .reverse();
      api.onboarding = ApiMocks.onboarding({ isApplicationTourPending: true });
      await page.addInitScript(
        ({ key, token }) => {
          localStorage.setItem(key, token);
          localStorage.setItem('onboarding_setup_pending', 'false');
          localStorage.setItem('onboarding_step', '47');
        },
        { key: STORAGE_KEYS.TOKEN_STORAGE, token: ApiMocks.loginToken() },
      );
      await page.goto('/advancedSettings');
    });

    test('should open the tab of every step and point the step at its element', async ({
      page,
    }) => {
      const tour = new Tour(page);
      await expect(tour.element(TourTarget.AdvancedSettingsSystemTab)).toHaveClass(
        /driver-active-element/,
      );

      for (const target of previousTargets) {
        await tour.backButton.click();
        await expect(tour.element(target)).toHaveClass(/driver-active-element/);
      }
    });
  });

  test.describe('when the setup is pending', () => {
    test.beforeEach(async ({ api, page }) => {
      api.onboarding = ApiMocks.onboarding({ isSetupPending: true });
      await page.clock.install();
      await page.goto('/');
    });

    test('should not skip a setup step with the arrow keys', async ({ page }) => {
      const tour = new Tour(page);
      await expect(tour.title).toHaveText('Welcome to AmbientZero');
      await page.clock.runFor(1000);
      await page.keyboard.press('ArrowRight');
      await expect(tour.title).toHaveText('Select your language');
      await page.clock.runFor(1000);

      await page.keyboard.press('ArrowRight');
      await tour.backButton.click();

      await expect(tour.title).toHaveText('Welcome to AmbientZero');
    });
  });
});
