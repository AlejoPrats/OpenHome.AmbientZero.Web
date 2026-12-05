import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { OnboardingService } from '../services/onboarding.service';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from '../steps/onboarding_complete_tour_steps';

export const onboardingGuard: CanActivateFn = () => {
  const localStorageService = inject(LocalStorageService);

  if (localStorageService.getOnboardingRunning()) {
    return true;
  }

  const onboarding = inject(OnboardingService);
  const onboardingSetupService = inject(OnboardingSetupService);
  const handleOnboard = () => {
    if (isSetupPending) {
      onboarding.addStepCollection(ONBOARDING_SETUP_STEPS);
    }

    if (isTourPending && (!onboarding.hasSteps() || isSetupPending)) {
      onboarding.addStepCollection(ONBOARDING_COMPLETE_TOUR_STEPS);
    }

    if (isSetupPending || isTourPending) {
      onboarding.start();
      localStorageService.setOnboardingRunning(true);
    }
  };

  let isSetupPending = false;
  let isTourPending = false;

  onboardingSetupService.loadOnboardingStatus().subscribe((status) => {
    isSetupPending = status.isSetupPending;
    isTourPending = status.isApplicationTourPending;
    handleOnboard();
  });

  return true;
};
