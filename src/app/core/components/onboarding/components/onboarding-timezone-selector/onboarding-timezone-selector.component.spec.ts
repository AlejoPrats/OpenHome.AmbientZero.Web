import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideTaiga, TuiNotificationService, TuiRoot } from '@taiga-ui/core';
import { of, throwError } from 'rxjs';

import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { SystemService } from 'app/shared/services/system.service';
import { OnboardingTimezoneSelectorComponent } from './onboarding-timezone-selector.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { OnboardingService } from '../../services/onboarding.service';

@Component({
  imports: [TuiRoot, OnboardingTimezoneSelectorComponent],
  template: `<tui-root><app-onboarding-timezone-selector /></tui-root>`,
})
class HostComponent {}

describe('OnboardingTimezoneSelectorComponent', () => {
  let component: OnboardingTimezoneSelectorComponent;
  let fixture: ComponentFixture<HostComponent>;
  let element: HTMLElement;
  let save: ReturnType<typeof vi.fn>;
  let openNotification: ReturnType<typeof vi.fn>;

  const nextButton = () =>
    element.querySelector<HTMLButtonElement>('.onboarding-popover-primary-button')!;
  const pick = async (name: string) => {
    element.querySelector<HTMLInputElement>('app-time-zone-selector input')!.click();
    await fixture.whenStable();
    Array.from(document.querySelectorAll<HTMLElement>('[tuiOption]'))
      .find((option) => option.textContent?.includes(name))!
      .click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    document.execCommand = vi.fn();
    save = vi.fn();
    openNotification = vi.fn(() => of(undefined));
    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [
        provideTaiga(),
        { provide: OnboardingService, useValue: { nextStep: vi.fn(), previousStep: vi.fn() } },
        { provide: OnboardingSetupService, useValue: { setTimezone: save } },
        { provide: TuiNotificationService, useValue: { open: openNotification } },
        {
          provide: SystemService,
          useValue: { getTimeZones: vi.fn(() => of([{ id: 'UTC', name: 'UTC' }])) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    element = fixture.nativeElement;
    component = fixture.debugElement.query(
      By.directive(OnboardingTimezoneSelectorComponent),
    ).componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    result                  | response                                 | message                 | appearance
    ${'was saved'}          | ${of(undefined)}                         | ${'timezone-saved'}     | ${'positive'}
    ${'could not be saved'} | ${throwError(() => new Error('failed'))} | ${'timezone-not-saved'} | ${'negative'}
  `('should say that the time zone $result', async ({ response, message, appearance }) => {
    save.mockReturnValue(response);
    await pick('UTC');

    nextButton().click();

    expect(openNotification).toHaveBeenCalledWith(
      `language.${message}`,
      expect.objectContaining({ appearance }),
    );
  });
});
