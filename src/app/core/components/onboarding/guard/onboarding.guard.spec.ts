import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, Observable, Subject } from 'rxjs';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingService } from '../services/onboarding.service';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from '../steps/onboarding_complete_tour_steps';

import { onboardingGuard } from './onboarding.guard';

describe('onboardingGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => onboardingGuard(...guardParameters));
  let status: Subject<OnboardingValidationResult>;
  let start: ReturnType<typeof vi.fn>;
  let addStepCollection: ReturnType<typeof vi.fn>;

  const runGuard = () =>
    firstValueFrom(
      executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as Observable<boolean>,
    );

  beforeEach(() => {
    status = new Subject();
    start = vi.fn();
    addStepCollection = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: OnboardingService,
          useValue: { start, addStepCollection, hasSteps: vi.fn(() => false) },
        },
        {
          provide: LocalStorageService,
          useValue: { getOnboardingRunning: vi.fn(() => false), setOnboardingRunning: vi.fn() },
        },
        {
          provide: OnboardingSetupService,
          useValue: { loadOnboardingStatus: () => status.asObservable() },
        },
      ],
    });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should wait for the onboarding status before allowing the navigation', async () => {
    const settled = vi.fn();

    runGuard().then(settled);
    await Promise.resolve();

    expect(settled).not.toHaveBeenCalled();
  });

  it('should allow the navigation once the onboarding status arrives', async () => {
    const result = runGuard();

    status.next({ isSetupPending: false, isApplicationTourPending: false });

    expect(await result).toBe(true);
  });

  describe('when the device is new and the user has not taken the tour yet', () => {
    beforeEach(async () => {
      const result = runGuard();
      status.next({ isSetupPending: true, isApplicationTourPending: true });
      await result;
    });

    it('should show the setup steps followed by the full tour', () => {
      expect(addStepCollection.mock.calls).toEqual([
        [ONBOARDING_SETUP_STEPS],
        [ONBOARDING_COMPLETE_TOUR_STEPS],
      ]);
    });

    it('should start the onboarding once', () => {
      expect(start).toHaveBeenCalledOnce();
    });
  });

  describe('when the device still needs to be set up', () => {
    beforeEach(async () => {
      const result = runGuard();
      status.next({ isSetupPending: true, isApplicationTourPending: false });
      await result;
    });

    it('should start the onboarding', () => {
      expect(start).toHaveBeenCalledOnce();
    });
  });

  describe('when the user has not taken the tour yet', () => {
    beforeEach(async () => {
      const result = runGuard();
      status.next({ isSetupPending: false, isApplicationTourPending: true });
      await result;
    });

    it('should start the onboarding', () => {
      expect(start).toHaveBeenCalledOnce();
    });
  });

  describe('when the setup and the tour are already done', () => {
    beforeEach(async () => {
      const result = runGuard();
      status.next({ isSetupPending: false, isApplicationTourPending: false });
      await result;
    });

    it('should not start the onboarding', () => {
      expect(start).not.toHaveBeenCalled();
    });
  });
});
