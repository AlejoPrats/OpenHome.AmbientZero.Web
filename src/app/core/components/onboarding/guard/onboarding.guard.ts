import { CanActivateFn } from '@angular/router';
import { EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import { map, of, switchMap } from 'rxjs';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingStateService } from '../services/onboarding-state.service';

const launchOnboarding = (injector: EnvironmentInjector, status: OnboardingValidationResult) =>
  import('./onboarding-launcher').then((launcher) =>
    runInInjectionContext(injector, () => launcher.launchOnboarding(status)),
  );

export const onboardingGuard: CanActivateFn = () => {
  if (inject(OnboardingStateService).isRunning()) {
    return true;
  }

  const injector = inject(EnvironmentInjector);

  return inject(OnboardingSetupService)
    .loadOnboardingStatus()
    .pipe(
      switchMap((status) =>
        status.isSetupPending || status.isApplicationTourPending
          ? launchOnboarding(injector, status)
          : of(undefined),
      ),
      map(() => true),
    );
};
