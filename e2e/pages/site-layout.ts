import { Locator, Page } from '@playwright/test';

export type Section = 'Temperature Chart' | 'Sensors' | 'Basic Settings' | 'Advanced Settings';
export type Theme = 'Light' | 'System' | 'Dark';

export class SiteLayout {
  readonly mainNavigation: Locator;
  readonly breadcrumbs: Locator;
  readonly menuToggle: Locator;
  readonly userMenuToggle: Locator;

  constructor(private readonly page: Page) {
    this.mainNavigation = page.getByRole('navigation', { name: 'Main' });
    this.breadcrumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    this.menuToggle = page.locator('#nav-menu-toggle');
    this.userMenuToggle = page.locator('.user-aside [tuiavatar]');
  }

  sectionLink(name: Section): Locator {
    return this.mainNavigation.getByRole('link', { name });
  }

  async goToSection(name: Section): Promise<void> {
    await this.openMenuIfCollapsed();
    await this.sectionLink(name).click();
  }

  async selectTheme(theme: Theme): Promise<void> {
    await this.userMenuToggle.click();
    await this.page.getByRole('button', { name: `${theme} theme`, exact: true }).click();
  }

  private async openMenuIfCollapsed(): Promise<void> {
    await this.menuToggle.waitFor({ state: 'attached' });
    if (await this.menuToggle.isVisible()) {
      await this.menuToggle.click();
    }
  }
}
