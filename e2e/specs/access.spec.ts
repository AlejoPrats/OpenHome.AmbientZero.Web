import { ProtectionLevel } from '../mocks/api-data';
import { expect, test } from '../support/test';
import { AdvancedSettingsPage } from '../pages/advanced-settings-page';
import { LoginModal } from '../pages/login-modal';
import { SiteLayout } from '../pages/site-layout';
import { BasicSettingsPage } from '../pages/basic-settings-page';
import { SensorListPage } from '../pages/sensor-list-page';
import { TemperatureChartPage } from '../pages/temperature-chart-page';

test.describe('Access and login', () => {
  test.describe('when the app protects settings', () => {
    test.beforeEach(async ({ api, page }) => {
      api.protectionLevel = ProtectionLevel.Settings;
      await page.goto('/');
    });

    test('should open the temperature chart without login', async ({ page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      const chartPage = new TemperatureChartPage(page);
      await layout.goToSection('Temperature Chart');

      await expect(chartPage.heading).toBeVisible();
      await expect(loginModal.dialog).toBeHidden();
    });

    test('should ask for login before opening basic settings', async ({ page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      await layout.goToSection('Basic Settings');

      await expect(loginModal.dialog).toBeVisible();
    });

    test('should open basic settings after a successful login', async ({ page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      const settings = new BasicSettingsPage(page);
      await layout.goToSection('Basic Settings');

      await loginModal.login();

      await expect(settings.heading).toBeVisible();
      await expect(page.getByText('Login Successful')).toBeVisible();
    });

    test('should show an error for wrong credentials', async ({ api, page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      api.loginSucceeds = false;
      await layout.goToSection('Basic Settings');

      await loginModal.login('test-user', 'wrong-password');

      await expect(page.getByText('Username Or Password Incorrect')).toBeVisible();
      await expect(loginModal.dialog).toBeVisible();
    });

    test('should lock the login after 5 failed attempts', async ({ api, page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      api.loginSucceeds = false;
      await layout.goToSection('Basic Settings');

      for (let attempt = 0; attempt < 5; attempt++) {
        await loginModal.login('test-user', 'wrong-password');
        await expect(page.getByText('Username Or Password Incorrect').first()).toBeVisible();
      }

      await expect(loginModal.loginButton).toBeDisabled();
      await expect(loginModal.dialog.getByText(/Try again in \d+ seconds/)).toBeVisible();
    });

    test('should stay on the current page when login is cancelled', async ({ page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      const chartPage = new TemperatureChartPage(page);
      await layout.goToSection('Temperature Chart');
      await expect(chartPage.heading).toBeVisible();
      await layout.goToSection('Basic Settings');

      await loginModal.cancelButton.click();

      await expect(loginModal.dialog).toBeHidden();
      await expect(page).toHaveURL(/\/chart$/);
    });
  });

  test.describe('when the app is open', () => {
    test.beforeEach(async ({ api, page }) => {
      api.protectionLevel = ProtectionLevel.Open;
      await page.goto('/');
    });

    test('should open basic settings without login', async ({ page }) => {
      const layout = new SiteLayout(page);
      const settings = new BasicSettingsPage(page);
      await layout.goToSection('Basic Settings');

      await expect(settings.heading).toBeVisible();
    });

    test('should let the user log in again when the session expires', async ({ api, page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      const advancedSettings = new AdvancedSettingsPage(page);
      const sensorList = new SensorListPage(page);
      await layout.goToSection('Advanced Settings');
      await loginModal.login();
      await expect(advancedSettings.tab('General')).toBeVisible();
      await expect(loginModal.dialog).toBeHidden();
      api.override('GET', '/Sensor/GetSensorData', (route) => {
        api.removeOverride('GET', '/Sensor/GetSensorData');
        return route.fulfill({ status: 401, body: '' });
      });

      await layout.goToSection('Sensors');

      await expect(loginModal.dialog).toBeVisible();
      await expect(page.locator('app-loading-indicator .background')).toBeHidden();

      await loginModal.login();

      await expect(sensorList.rows).toHaveCount(api.sensors.length);
    });

    test('should always ask for login before opening advanced settings', async ({ page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      await layout.goToSection('Advanced Settings');

      await expect(loginModal.dialog).toBeVisible();
    });
  });

  test.describe('when every page is protected', () => {
    test('should ask for login before opening the sensor list', async ({ api, page }) => {
      const layout = new SiteLayout(page);
      const loginModal = new LoginModal(page);
      api.protectionLevel = ProtectionLevel.All;
      await page.goto('/');

      await layout.goToSection('Sensors');

      await expect(loginModal.dialog).toBeVisible();
    });
  });

  test('should open a page from a direct link on the first visit', async ({ page }) => {
    const sensorList = new SensorListPage(page);
    await page.goto('/list');

    await expect(sensorList.heading).toBeVisible({ timeout: 5_000 });
  });
});
