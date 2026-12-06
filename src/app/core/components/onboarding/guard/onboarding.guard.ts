import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { map, tap } from 'rxjs';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingService } from '../services/onboarding.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from '../steps/onboarding_complete_tour_steps';

export const onboardingGuard: CanActivateFn = () => {
  const onboarding = inject(OnboardingService);

  if (onboarding.isRunning()) {
    return true;
  }

  const onboardingSetupService = inject(OnboardingSetupService);
  const handleOnboard = ({
    isSetupPending,
    isApplicationTourPending,
  }: OnboardingValidationResult) => {
    if (isSetupPending) {
      onboarding.addStepCollection(ONBOARDING_SETUP_STEPS);
    }

    if (isApplicationTourPending && (!onboarding.hasSteps() || isSetupPending)) {
      onboarding.addStepCollection(ONBOARDING_COMPLETE_TOUR_STEPS);
    }

    if (isSetupPending || isApplicationTourPending) {
      onboarding.start();
    }
  };

  return onboardingSetupService.loadOnboardingStatus().pipe(
    tap(handleOnboard),
    map(() => true),
  );
};
