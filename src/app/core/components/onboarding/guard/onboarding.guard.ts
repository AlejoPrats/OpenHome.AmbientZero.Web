import { CanActivateFn } from '@angular/router';
import { EnvironmentInjector, inject, runInInjectionContext } from '@angular/core';
import { map, of, switchMap } from 'rxjs';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';

const launchOnboarding = (injector: EnvironmentInjector, status: OnboardingValidationResult) =>
  import('./onboarding-launcher').then((launcher) =>
    runInInjectionContext(injector, () => launcher.launchOnboarding(status)),
  );

export const onboardingGuard: CanActivateFn = () => {
  const onboardingSetupService = inject(OnboardingSetupService);

  if (onboardingSetupService.isRunning()) {
    return true;
  }

  const injector = inject(EnvironmentInjector);

  return onboardingSetupService.loadOnboardingStatus().pipe(
    switchMap((status) =>
      status.isSetupPending || status.isApplicationTourPending
        ? launchOnboarding(injector, status)
        : of(undefined),
    ),
    map(() => true),
  );
};
