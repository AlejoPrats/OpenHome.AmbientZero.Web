import { expect, test } from '../support/test';
import { ApiMocks } from '../mocks/api-data';
import { AdvancedSettingsPage } from '../pages/advanced-settings-page';
import { LoginModal } from '../pages/login-modal';
import { SiteLayout } from '../pages/site-layout';

const groupedDigits = (value: number) =>
  new RegExp(`^${value.toLocaleString('en-US').replace(',', '\\s')}$`);

test.describe('Advanced settings', () => {
  test.beforeEach(async ({ page }) => {
    const layout = new SiteLayout(page);
    const loginModal = new LoginModal(page);
    const advancedSettings = new AdvancedSettingsPage(page);
    await page.goto('/');
    await layout.goToSection('Advanced Settings');
    await loginModal.login();
    await expect(advancedSettings.saveButton).toBeVisible();
  });

  test('should switch tabs from the keyboard', async ({ page }) => {
    const loginModal = new LoginModal(page);
    await expect(loginModal.dialog).toBeHidden();

    await page.getByRole('tab', { name: 'General' }).press('ArrowRight');
    await page.keyboard.press('Enter');

    await expect(page.getByRole('tab', { name: 'Network' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(page.getByRole('tabpanel', { name: 'Network' })).toBeVisible();
  });

  test('should not open the Users tab yet', async ({ page }) => {
    const layout = new SiteLayout(page);
    const advancedSettings = new AdvancedSettingsPage(page);

    await advancedSettings.tab('Users').click({ force: true });

    await expect(advancedSettings.tab('Users')).toBeDisabled();
    await expect(layout.breadcrumbs).toContainText('General');
  });

  test.describe('General tab', () => {
    test('should show the saved battery range', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      const { maxBatteryValue, minBatteryValue } = api.advancedSettings.generalSettings;

      await expect(advancedSettings.maxBatteryField).toHaveValue(groupedDigits(maxBatteryValue));
      await expect(advancedSettings.minBatteryField).toHaveValue(groupedDigits(minBatteryValue));
    });

    test('should save the update options', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      await advancedSettings.automaticUpdatesSwitch.click();

      await advancedSettings.saveButton.click();

      await expect(page.getByText('General Settings Saved Successfully')).toBeVisible();
      expect(
        JSON.parse(
          api.callsTo('PATCH', '/AdvancedApplicationSettings/UpdateGeneralSettings')[0].body!,
        ),
      ).toMatchObject({ automaticUpdatesEnabled: true });
    });

    test('should check for new versions', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await advancedSettings.checkForUpdatesButton.click();

      await expect.poll(() => api.callsTo('GET', '/Versioning/UpdateVersion').length).toBe(1);
    });

    test('should offer an update for a module with a newer version', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.updateModuleButton('API')).toBeVisible();
    });

    test('should not offer an update for a module that is up to date', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.updateModuleButton('Web')).toHaveCount(0);
    });

    test('should update a module', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await advancedSettings.updateModuleButton('API').click();

      await expect(page.getByText('Module Updated Successfully')).toBeVisible();
      expect(JSON.parse(api.callsTo('POST', '/Versioning/UpdateModule')[0].body!)).toMatchObject({
        moduleId: 'module-1',
        isForcedUpdate: false,
      });
    });

    test('should start a backup export', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await advancedSettings.exportButton.click();
      await page.getByRole('dialog').getByRole('button', { name: 'Generate' }).click();

      await expect
        .poll(() => api.callsTo('GET', '/Backup/GenerateBackup').length, { timeout: 3_000 })
        .toBe(1);
    });

    test('should download the backup once it finishes', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      const exportDialog = page.getByRole('dialog');
      await page.clock.install();
      await advancedSettings.exportButton.click();
      await exportDialog.getByRole('button', { name: 'Generate' }).click();

      await page.clock.runFor(7_000);
      await expect(page.getByText('100%')).toBeVisible();
      await page.locator('app-loading-indicator').getByRole('button', { name: 'Close' }).click();

      const download = page.waitForEvent('download');
      await exportDialog.getByRole('button', { name: 'Download' }).click();

      expect((await download).suggestedFilename()).toBe(ApiMocks.backupFileName);
    });

    test('should open the import dialog', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await advancedSettings.importButton.click();

      await expect(page.getByRole('dialog')).toBeVisible({ timeout: 3_000 });
    });
  });

  test.describe('Network tab', () => {
    test.beforeEach(async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      await advancedSettings.openTab('Network');
    });

    test('should show the access point settings', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.accessPointNameField).toHaveValue(
        api.advancedSettings.accessPointSettings.accessPointName,
      );
      await expect(advancedSettings.accessPointSecurityField).toHaveValue('Open');
    });

    test('should disable the password for an open access point', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.accessPointPasswordField).toBeDisabled();
    });

    test('should save the access point name', async ({ api, page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      await advancedSettings.accessPointNameField.fill('renamed-access-point');

      await advancedSettings.saveButton.click();

      await expect(page.getByText('Network Settings Saved Successfully')).toBeVisible();
      expect(
        JSON.parse(
          api.callsTo('PATCH', '/AdvancedApplicationSettings/UpdateNetworkSettings')[0].body!,
        ),
      ).toMatchObject({ ssid: 'renamed-access-point', apSecurity: 0 });
    });
  });

  test.describe('Security tab', () => {
    test.beforeEach(async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);
      await advancedSettings.openTab('Security');
    });

    test('should show the current protection level', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.protectionField).toHaveValue('Settings');
    });

    test('should label the protection field correctly', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await expect(advancedSettings.protectionField).toHaveAccessibleName(
        'Select a protection level',
      );
    });
  });

  test.describe('System tab', () => {
    test('should show the memory, swap and CPU status', async ({ page }) => {
      const advancedSettings = new AdvancedSettingsPage(page);

      await advancedSettings.openTab('System');

      await expect(advancedSettings.systemStatusHeadings).toHaveText([
        'Ram Status',
        'Swap Status',
        'Cpu Status',
      ]);
    });
  });
});

test.describe('Advanced settings when the system information is unavailable', () => {
  test.beforeEach(async ({ api, page }) => {
    const layout = new SiteLayout(page);
    const loginModal = new LoginModal(page);
    api.override('GET', '/System/GetSystemInformation', (route) =>
      route.fulfill({ status: 500, body: '' }),
    );
    await page.goto('/');
    await layout.goToSection('Advanced Settings');
    await loginModal.login();
  });

  test('should still open the page', async ({ page }) => {
    const advancedSettings = new AdvancedSettingsPage(page);

    await expect(advancedSettings.saveButton).toBeVisible();
  });

  test('should show the system status as not available', async ({ page }) => {
    const advancedSettings = new AdvancedSettingsPage(page);

    await advancedSettings.openTab('System');

    await expect(advancedSettings.systemStatusHeadings).toHaveText([
      'Ram Status',
      'Swap Status',
      'Cpu Status',
    ]);
    await expect(page.getByText('Not available').first()).toBeVisible();
  });
});
