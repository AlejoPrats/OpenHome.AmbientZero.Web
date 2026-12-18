import { TourTarget, tourTargetSelector } from 'app/core/components/onboarding/models/tour-target';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTaiga } from '@taiga-ui/core';
import { vi } from 'vitest';

import { SiteLayoutComponent } from './site-layout.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { AdditionalPageInformationService } from 'app/core/services/additional-page-information.service';
import { BreadcrumbService } from 'app/core/services/breadcrumb.service';

@Component({ template: '' })
class EmptyPageComponent {}

describe('SiteLayout', () => {
  let component: SiteLayoutComponent;
  let fixture: ComponentFixture<SiteLayoutComponent>;
  let element: HTMLElement;
  let router: Router;

  const menuToggle = () => element.querySelector<HTMLButtonElement>('#nav-menu-toggle')!;
  const menu = () => element.querySelector<HTMLElement>('#nav-menu')!;
  const sidebarToggle = () => element.querySelector<HTMLButtonElement>('.sidebar-toggle')!;
  const backdrop = () => element.querySelector<HTMLElement>('.sidebar-backdrop');

  const openMenu = async () => {
    menuToggle().click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [SiteLayoutComponent, getTranslationModuleMock()],
      providers: [
        provideRouter([
          { path: 'chart', component: EmptyPageComponent },
          { path: 'list', component: EmptyPageComponent },
        ]),
        provideTaiga(),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(SiteLayoutComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    delete (window as unknown as Record<string, unknown>)['matchMedia'];
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should give the user menu button an accessible name', () => {
    const userMenuToggle = element.querySelector<HTMLButtonElement>('.user-menu-toggle')!;

    expect(userMenuToggle.tagName).toBe('BUTTON');
    expect(userMenuToggle.getAttribute('aria-label')).toBe('siteLayout.user-menu');
  });

  it('should keep every navigation item reachable by the onboarding tour', () => {
    const targets = Array.from(element.querySelectorAll('[tuiAsideItem][data-tour]'), (item) =>
      item.getAttribute('data-tour'),
    );

    expect(targets).toEqual([
      TourTarget.NavTemperatureChart,
      TourTarget.NavSensors,
      TourTarget.NavBasicSettings,
      TourTarget.NavAdvancedSettings,
      TourTarget.NavHelp,
    ]);
  });

  it('should start with the menu closed', () => {
    expect(menuToggle().getAttribute('aria-expanded')).toBe('false');
    expect(menu().classList).not.toContain('open');
  });

  it('should open the menu when the toggle is pressed', async () => {
    await openMenu();

    expect(menuToggle().getAttribute('aria-expanded')).toBe('true');
    expect(menu().classList).toContain('open');
  });

  it('should close the menu when the toggle is pressed again', async () => {
    await openMenu();

    menuToggle().click();
    await fixture.whenStable();

    expect(menu().classList).not.toContain('open');
  });

  it('should close the menu when Escape is pressed', async () => {
    await openMenu();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(menu().classList).not.toContain('open');
  });

  it('should close the menu when a navigation link is clicked', async () => {
    await openMenu();

    element.querySelector<HTMLAnchorElement>(tourTargetSelector(TourTarget.NavSensors))!.click();
    await fixture.whenStable();

    expect(menu().classList).not.toContain('open');
  });

  it('should close the menu after navigating', async () => {
    await openMenu();

    await router.navigateByUrl('/chart');
    await fixture.whenStable();

    expect(menu().classList).not.toContain('open');
  });

  it('should close the menu when the backdrop is clicked', async () => {
    await openMenu();

    backdrop()!.click();
    await fixture.whenStable();

    expect(menu().classList).not.toContain('open');
    expect(backdrop()).toBeNull();
  });

  it('should collapse the expanded sidebar when the backdrop is clicked', async () => {
    sidebarToggle().click();
    await fixture.whenStable();

    backdrop()!.click();
    await fixture.whenStable();

    expect(sidebarToggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should collapse the expanded sidebar after navigating', async () => {
    sidebarToggle().click();
    await fixture.whenStable();

    await router.navigateByUrl('/chart');
    await fixture.whenStable();

    expect(sidebarToggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should mark the link of the current page', async () => {
    await router.navigateByUrl('/list');
    await fixture.whenStable();

    const current = element.querySelector('[aria-current="page"]');

    expect(current?.getAttribute('data-tour')).toBe(TourTarget.NavSensors);
  });

  it('should show the breadcrumbs and the page information', async () => {
    TestBed.inject(BreadcrumbService).addBreadcrumb('siteLayout.edit-sensor');
    TestBed.inject(BreadcrumbService).addTextBreadcrumb('Test Sensor 1');
    TestBed.inject(AdditionalPageInformationService).setAdditionalInformation(
      'siteLayout.last-updated',
    );
    await fixture.whenStable();

    expect(element.querySelector('tui-breadcrumbs')!.textContent).toContain(
      'siteLayout.edit-sensor',
    );
    expect(element.querySelector('[aria-current="page"]')!.textContent).toBe('Test Sensor 1');
    expect(element.querySelector('.page-info')!.textContent).toBe('siteLayout.last-updated');
  });
});
