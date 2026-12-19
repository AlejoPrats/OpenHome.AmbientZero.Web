import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTaiga, TuiRoot } from '@taiga-ui/core';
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
    };

    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [provideTaiga(), { provide: DemoBackend, useValue: backend }],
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
      ${'demo-control-protection-open'}         | ${false}
      ${'demo-control-protection-settings'}     | ${true}
      ${'demo-control-protection-all'}          | ${false}
      ${'demo-control-no-sensors'}              | ${false}
      ${'demo-control-update-available'}        | ${true}
      ${'demo-control-fail-sensors'}            | ${false}
      ${'demo-control-fail-system-information'} | ${true}
      ${'demo-control-fail-basic-settings'}     | ${false}
      ${'demo-control-fail-general-settings'}   | ${false}
      ${'demo-control-slow-responses'}          | ${false}
    `('should show the control $label checked as $checked', async ({ label, checked }) => {
      backend.scenario.mockReturnValue({ ...reflectingScenario });

      buttonNamed('demo-control-open').click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(control(label).checked).toBe(checked);
    });
  });

  describe('applying', () => {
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

    it('should run the onboarding again and reload the app', async () => {
      backend.scenario.mockReturnValue({ ...emptyScenario });
      await press('demo-control-open');

      await press('demo-control-restart-onboarding');

      expect(backend.restartOnboarding).toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });
  });
});
