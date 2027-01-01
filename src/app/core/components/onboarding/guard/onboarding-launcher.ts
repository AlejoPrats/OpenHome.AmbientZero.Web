import { inject } from '@angular/core';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { OnboardingService } from '../services/onboarding.service';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from '../steps/onboarding_complete_tour_steps';

export function launchOnboarding({
  isSetupPending,
  isApplicationTourPending,
}: OnboardingValidationResult): void {
  const onboarding = inject(OnboardingService);

  if (isSetupPending) {
    onboarding.addStepCollection(ONBOARDING_SETUP_STEPS);
  }

  if (isApplicationTourPending && (!onboarding.hasSteps() || isSetupPending)) {
    onboarding.addStepCollection(ONBOARDING_COMPLETE_TOUR_STEPS);
  }

  onboarding.start();
}
