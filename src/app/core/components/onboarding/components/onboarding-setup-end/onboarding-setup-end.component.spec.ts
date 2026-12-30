import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiNotificationService } from '@taiga-ui/core';
import { of, throwError } from 'rxjs';

import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingSetupEndComponent } from './onboarding-setup-end.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { OnboardingService } from '../../services/onboarding.service';

describe('OnboardingSetupEndComponent', () => {
  let component: OnboardingSetupEndComponent;
  let fixture: ComponentFixture<OnboardingSetupEndComponent>;
  let finishSetup: ReturnType<typeof vi.fn>;
  let openNotification: ReturnType<typeof vi.fn>;

  const finishButton = () =>
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.onboarding-popover-primary-button',
    )!;

  beforeEach(async () => {
    localStorage.clear();
    finishSetup = vi.fn();
    openNotification = vi.fn(() => of(undefined));
    await TestBed.configureTestingModule({
      imports: [OnboardingSetupEndComponent, getTranslationModuleMock()],
      providers: [
        { provide: OnboardingService, useValue: { nextStep: vi.fn(), clearSetupSteps: vi.fn() } },
        { provide: OnboardingSetupService, useValue: { finishOnboardingSetup: finishSetup } },
        { provide: TuiNotificationService, useValue: { open: openNotification } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OnboardingSetupEndComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    result                     | response                                 | message                  | appearance
    ${'was completed'}         | ${of(undefined)}                         | ${'setup-completed'}     | ${'positive'}
    ${'could not be finished'} | ${throwError(() => new Error('failed'))} | ${'setup-not-completed'} | ${'negative'}
  `('should say that the setup $result', ({ response, message, appearance }) => {
    finishSetup.mockReturnValue(response);

    finishButton().click();

    expect(openNotification).toHaveBeenCalledWith(
      `language.${message}`,
      expect.objectContaining({ appearance }),
    );
  });
});
