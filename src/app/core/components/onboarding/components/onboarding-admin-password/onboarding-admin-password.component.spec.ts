import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiNotificationService } from '@taiga-ui/core';
import { of, throwError } from 'rxjs';

import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingAdminPasswordComponent } from './onboarding-admin-password.component';
import { OnboardingService } from '../../services/onboarding.service';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('OnboardingAdminPasswordComponent', () => {
  let component: OnboardingAdminPasswordComponent;
  let fixture: ComponentFixture<OnboardingAdminPasswordComponent>;
  let element: HTMLElement;
  let save: ReturnType<typeof vi.fn>;
  let openNotification: ReturnType<typeof vi.fn>;

  const nextButton = () =>
    element.querySelector<HTMLButtonElement>('.onboarding-popover-primary-button')!;
  const type = (field: string, password: string) => {
    const input = element.querySelector<HTMLInputElement>(field)!;
    input.value = password;
    input.dispatchEvent(new Event('input'));
  };

  beforeEach(async () => {
    save = vi.fn();
    openNotification = vi.fn(() => of(undefined));
    await TestBed.configureTestingModule({
      imports: [OnboardingAdminPasswordComponent, getTranslationModuleMock()],
      providers: [
        { provide: OnboardingService, useValue: { nextStep: vi.fn(), previousStep: vi.fn() } },
        { provide: OnboardingSetupService, useValue: { setAdminPassword: save } },
        { provide: TuiNotificationService, useValue: { open: openNotification } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OnboardingAdminPasswordComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    result                  | response                                 | message                 | appearance
    ${'was saved'}          | ${of(undefined)}                         | ${'password-saved'}     | ${'positive'}
    ${'could not be saved'} | ${throwError(() => new Error('failed'))} | ${'password-not-saved'} | ${'negative'}
  `('should say that the password $result', async ({ response, message, appearance }) => {
    save.mockReturnValue(response);
    type('#password', 'abc123');
    type('#password-confirm', 'abc123');
    fixture.detectChanges();
    await fixture.whenStable();

    nextButton().click();

    expect(openNotification).toHaveBeenCalledWith(
      `language.${message}`,
      expect.objectContaining({ appearance }),
    );
  });
});
