import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingService } from '../services/onboarding.service';

import { onboardingGuard } from './onboarding.guard';

describe('onboardingGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => onboardingGuard(...guardParameters));
  let status: Subject<OnboardingValidationResult>;
  let start: ReturnType<typeof vi.fn>;
  let results: unknown[];

  const runGuard = () =>
    (
      executeGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot) as Observable<boolean>
    ).subscribe((result) => results.push(result));

  beforeEach(() => {
    status = new Subject();
    start = vi.fn();
    results = [];

    TestBed.configureTestingModule({
      providers: [
        {
          provide: OnboardingService,
          useValue: { start, addStepCollection: vi.fn(), hasSteps: vi.fn(() => false) },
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

  it('should wait for the onboarding status before allowing the navigation', () => {
    runGuard();

    expect(results).toEqual([]);
  });

  it('should allow the navigation once the onboarding status arrives', () => {
    runGuard();

    status.next({ isSetupPending: false, isApplicationTourPending: false });

    expect(results).toEqual([true]);
  });

  it.each`
    isSetupPending | isApplicationTourPending | starts
    ${true}        | ${false}                 | ${1}
    ${false}       | ${true}                  | ${1}
    ${false}       | ${false}                 | ${0}
  `(
    'should start the onboarding $starts time(s) when setup pending is $isSetupPending and tour pending is $isApplicationTourPending',
    ({ isSetupPending, isApplicationTourPending, starts }) => {
      runGuard();

      status.next({ isSetupPending, isApplicationTourPending });

      expect(start).toHaveBeenCalledTimes(starts);
    },
  );
});
