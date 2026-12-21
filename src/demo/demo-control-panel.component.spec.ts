import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTaiga, TuiRoot } from '@taiga-ui/core';
import { TuiSegmented } from '@taiga-ui/kit';
import { By } from '@angular/platform-browser';
import { Mock, vi } from 'vitest';

import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { ProtectionLevel } from 'mock-api/api-mocks';
import { DemoBackend, DemoScenario } from './demo-backend';
import { DemoControlPanelComponent } from './demo-control-panel.component';

@Component({
  imports: [TuiRoot, DemoControlPanelComponent],
  template: '<tui-root><app-demo-control-panel /></tui-root>',
})
class HostComponent {}

type DemoBackendStub = {
  scenario: Mock<() => DemoScenario>;
  applyScenario: Mock<(scenario: DemoScenario) => void>;
  restartOnboarding: Mock<() => void>;
  skipOnboarding: Mock<() => void>;
};

describe('DemoControlPanelComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let backend: DemoBackendStub;
  let reload: Mock<() => void>;

  const emptyScenario: DemoScenario = {
    rejectLogin: false,
    protectionLevel: ProtectionLevel.Open,
    noSensors: false,
    updateAvailable: false,
    failingRequests: [],
    slowResponses: false,
  };

  const reflectingScenario: DemoScenario = {
    rejectLogin: false,
    protectionLevel: ProtectionLevel.Settings,
    noSensors: false,
    updateAvailable: true,
    failingRequests: ['GET /System/GetSystemInformation'],
    slowResponses: false,
  };

  const control = (label: string) =>
    Array.from(document.querySelectorAll<HTMLLabelElement>('tui-dialog label'))
      .find((element) => element.textContent?.trim() === label)!
      .querySelector<HTMLInputElement>('input')!;

  const buttonNamed = (name: string) =>
    Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find(
      (button) => button.textContent?.trim() === name,
    )!;

  const press = async (name: string) => {
    buttonNamed(name).click();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const toggle = async (label: string) => {
    control(label).click();
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    reload = vi.fn();
    vi.stubGlobal('location', { reload });
    backend = {
      scenario: vi.fn(() => ({ ...emptyScenario })),
      applyScenario: vi.fn(),
      restartOnboarding: vi.fn(),
      skipOnboarding: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [
        provideZonelessChangeDetection(),
        provideTaiga(),
        { provide: DemoBackend, useValue: backend },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(fixture.nativeElement.querySelector('app-demo-control-panel')).toBeTruthy();
  });

  describe('opening', () => {
    it.each`
      label                                     | checked
      ${'demo-control-reject-login'}            | ${false}
      ${'demo-control-no-sensors'}              | ${false}
      ${'demo-control-update-available'}        | ${true}
      ${'demo-control-fail-sensors'}            | ${false}
      ${'demo-control-fail-system-information'} | ${true}
      ${'demo-control-fail-basic-settings'}     | ${false}
      ${'demo-control-fail-general-settings'}   | ${false}
      ${'demo-control-slow-responses'}          | ${false}
    `('should show the control $label checked as $checked', async ({ label, checked }) => {
      backend.scenario.mockReturnValue({ ...reflectingScenario });

      await press('demo-control-open');

      expect(control(label).checked).toBe(checked);
    });
  });

  describe('sections', () => {
    const sectionNamed = (name: string) =>
      Array.from(document.querySelectorAll<HTMLElement>('[aria-labelledby]')).find(
        (element) =>
          document.getElementById(element.getAttribute('aria-labelledby')!)?.textContent?.trim() ===
          name,
      )!;

    it.each`
      section                      | member
      ${'demo-control-behaviour'}  | ${'demo-control-reject-login'}
      ${'demo-control-behaviour'}  | ${'demo-control-no-sensors'}
      ${'demo-control-behaviour'}  | ${'demo-control-update-available'}
      ${'demo-control-behaviour'}  | ${'demo-control-slow-responses'}
      ${'demo-control-protection'} | ${'demo-control-protection-all'}
      ${'demo-control-onboarding'} | ${'demo-control-restart-onboarding'}
      ${'demo-control-onboarding'} | ${'demo-control-skip-onboarding'}
    `('should place $member under $section', async ({ section, member }) => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      expect(
        Array.from(sectionNamed(section).querySelectorAll('label, button')).some(
          (element) => element.textContent?.trim() === member,
        ),
      ).toBe(true);
    });
  });

  describe('protection', () => {
    it('should select the option of the scenario protection level', async () => {
      backend.scenario.mockReturnValue({ ...reflectingScenario });

      await press('demo-control-open');

      expect(
        fixture.debugElement.query(By.directive(TuiSegmented)).componentInstance.activeItemIndex(),
      ).toBe(1);
    });

    it('should name the protection control after its label', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      const labelId = document.querySelector('tui-segmented')!.getAttribute('aria-labelledby');

      expect(document.getElementById(labelId!)!.textContent!.trim()).toBe(
        'demo-control-protection',
      );
    });
  });

  describe('applying', () => {
    it.each`
      option                                | current                     | picked
      ${'demo-control-protection-open'}     | ${ProtectionLevel.All}      | ${ProtectionLevel.Open}
      ${'demo-control-protection-settings'} | ${ProtectionLevel.Open}     | ${ProtectionLevel.Settings}
      ${'demo-control-protection-all'}      | ${ProtectionLevel.Settings} | ${ProtectionLevel.All}
    `('should apply the protection level of $option', async ({ option, current, picked }) => {
      backend.scenario.mockReturnValue({ ...emptyScenario, protectionLevel: current });
      await press('demo-control-open');
      await press(option);

      await press('demo-control-apply');

      expect(backend.applyScenario).toHaveBeenCalledWith({
        ...emptyScenario,
        protectionLevel: picked,
      });
    });

    it('should apply the changed scenario and reload the app', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');
      await toggle('demo-control-reject-login');
      await toggle('demo-control-fail-sensors');

      await press('demo-control-apply');

      expect(backend.applyScenario).toHaveBeenCalledWith({
        ...emptyScenario,
        rejectLogin: true,
        failingRequests: ['GET /Sensor/GetSensorData'],
      });
      expect(reload).toHaveBeenCalled();
    });

    it('should discard the changes and keep the app as it is when cancelled', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');
      await toggle('demo-control-reject-login');

      await press('demo-control-cancel');

      expect(backend.applyScenario).not.toHaveBeenCalled();
      expect(reload).not.toHaveBeenCalled();
    });

    it('should close the dialog when cancelled', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      await press('demo-control-cancel');

      expect(document.querySelector('tui-dialog')).toBeNull();
    });

    it('should run the onboarding again and reload the app', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      await press('demo-control-restart-onboarding');

      expect(backend.restartOnboarding).toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });

    it('should skip the onboarding and reload the app', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      await press('demo-control-skip-onboarding');

      expect(backend.skipOnboarding).toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });
  });
});
