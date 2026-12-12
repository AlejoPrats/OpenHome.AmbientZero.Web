import { Locator, Page } from '@playwright/test';

export type AdvancedSettingsTab =
  | 'General'
  | 'Network'
  | 'Security'
  | 'Users'
  | 'Dashboard'
  | 'System';

export class AdvancedSettingsPage {
  readonly saveButton: Locator;
  readonly checkForUpdatesSwitch: Locator;
  readonly automaticUpdatesSwitch: Locator;
  readonly maxBatteryField: Locator;
  readonly minBatteryField: Locator;
  readonly checkForUpdatesButton: Locator;
  readonly exportButton: Locator;
  readonly importButton: Locator;
  readonly accessPointNameField: Locator;
  readonly accessPointPasswordField: Locator;
  readonly accessPointSecurityField: Locator;
  readonly protectionField: Locator;
  readonly systemStatusHeadings: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.saveButton = main.getByRole('button', { name: 'Save' });
    this.checkForUpdatesSwitch = main.getByRole('switch').nth(0);
    this.automaticUpdatesSwitch = main.getByRole('switch').nth(1);
    this.maxBatteryField = main.getByRole('textbox', { name: 'Max' });
    this.minBatteryField = main.getByRole('textbox', { name: 'Min' });
    this.checkForUpdatesButton = main.getByRole('button', { name: 'Check For Updates' });
    this.exportButton = main.getByRole('button', { name: 'Export' });
    this.importButton = main.getByRole('button', { name: 'Import' });
    this.accessPointNameField = main.getByRole('textbox', { name: 'Access Point Name' });
    this.accessPointPasswordField = main.getByRole('textbox', { name: 'Access Point Password' });
    this.accessPointSecurityField = main.getByRole('combobox', { name: 'AccessPoint Security' });
    this.protectionField = main
      .locator('#advanced-settings-application-security-section')
      .getByRole('combobox');
    this.systemStatusHeadings = main.getByRole('heading', { level: 2 });
  }

  tab(name: AdvancedSettingsTab): Locator {
    return this.page.locator(`#advanced-settings-${name.toLowerCase()}-tab`);
  }

  async openTab(name: AdvancedSettingsTab): Promise<void> {
    await this.tab(name).click();
  }

  versionRow(moduleName: string): Locator {
    return this.page.getByRole('main').locator('.table-row').filter({ hasText: moduleName });
  }

  updateModuleButton(moduleName: string): Locator {
    return this.versionRow(moduleName).locator('tui-icon');
  }
}
