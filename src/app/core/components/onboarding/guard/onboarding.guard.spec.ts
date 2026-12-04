import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { of } from 'rxjs';

import { LocalStorageService } from 'app/core/services/local-storage.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingService } from '../services/onboarding.service';
import { onboardingGuard } from './onboarding.guard';

describe('onboardingGuard', () => {
  let isRunning: ReturnType<typeof vi.fn>;
  let start: ReturnType<typeof vi.fn>;
  let validateOnboarding: ReturnType<typeof vi.fn>;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => onboardingGuard(...guardParameters));
  const activate = () => executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot);

  beforeEach(() => {
    isRunning = vi.fn(() => false);
    start = vi.fn();
    validateOnboarding = vi.fn(() => of({ isSetupPending: false, isApplicationTourPending: true }));

    TestBed.configureTestingModule({
      providers: [
        {
          provide: OnboardingService,
          useValue: { isRunning, start, hasSteps: vi.fn(() => false), addStepCollection: vi.fn() },
        },
        { provide: OnboardingSetupService, useValue: { validateOnboarding } },
      ],
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should start the onboarding when the tour is pending', () => {
    activate();

    expect(start).toHaveBeenCalledTimes(1);
  });

  describe('while the onboarding is running', () => {
    beforeEach(() => {
      isRunning.mockReturnValue(true);
    });

    it('should not check the onboarding status again', () => {
      activate();

      expect(validateOnboarding).not.toHaveBeenCalled();
      expect(start).not.toHaveBeenCalled();
    });

    it('should let the page open', () => {
      expect(activate()).toBe(true);
    });
  });

  describe('after the page reloads with an old running flag', () => {
    beforeEach(() => {
      localStorage.setItem('onboarding_running', 'true');
      TestBed.inject(LocalStorageService).setOnboardingTourStatus(true);
      TestBed.inject(LocalStorageService).setOnboardingSetupStatus(false);
    });

    it('should start the onboarding again', () => {
      activate();

      expect(start).toHaveBeenCalledTimes(1);
    });
  });
});
