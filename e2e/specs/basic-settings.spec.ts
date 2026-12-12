import { expect, test } from '../support/test';
import { BasicSettingsPage } from '../pages/basic-settings-page';
import { SiteLayout } from '../pages/site-layout';

test.describe('Basic settings', () => {
  test.beforeEach(async ({ page }) => {
    const layout = new SiteLayout(page);
    const settings = new BasicSettingsPage(page);
    await page.goto('/');
    await layout.goToSection('Basic Settings');
    await expect(settings.heading).toBeVisible();
  });

  test('should keep Save disabled until something changes', async ({ page }) => {
    const settings = new BasicSettingsPage(page);

    await expect(settings.saveButton).toBeDisabled();
  });

  test('should label the display unit field with readable text', async ({ page }) => {
    const settings = new BasicSettingsPage(page);

    await expect(settings.unitField).toHaveAccessibleName('Select a Unit');
  });

  test('should show the saved time zone', async ({ api, page }) => {
    const settings = new BasicSettingsPage(page);

    await expect(settings.timeZoneField).toHaveValue(api.basicSettings.timeZone);
  });

  test('should save a new time zone', async ({ api, page }) => {
    const settings = new BasicSettingsPage(page);
    await settings.selectTimeZone('Etc/GMT-1');

    await settings.save();

    await expect(page.getByText('Settings Saved Successfully')).toBeVisible();
    expect(
      JSON.parse(api.callsTo('PUT', '/ApplicationSettings/SaveApplicationSettings')[0].body!),
    ).toMatchObject({ timeZone: 'Etc/GMT-1' });
  });

  test('should save a new display unit', async ({ api, page }) => {
    const settings = new BasicSettingsPage(page);
    await settings.selectUnit('Kelvin');

    await settings.save();

    await expect(page.getByText('Settings Saved Successfully')).toBeVisible();
    expect(
      JSON.parse(api.callsTo('PUT', '/ApplicationSettings/SaveApplicationSettings')[0].body!),
    ).toMatchObject({ displayUnit: 2 });
  });

  test('should show an error when saving fails', async ({ api, page }) => {
    const settings = new BasicSettingsPage(page);
    api.override('PUT', '/ApplicationSettings/SaveApplicationSettings', (route) =>
      route.fulfill({ status: 500, body: '' }),
    );
    await settings.selectUnit('Kelvin');

    await settings.save();

    await expect(page.getByText('Failed To Save Settings')).toBeVisible();
  });
});
