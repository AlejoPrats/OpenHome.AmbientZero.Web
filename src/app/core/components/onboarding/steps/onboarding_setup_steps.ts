import { OnboardingAdminPasswordComponent } from '../components/onboarding-admin-password/onboarding-admin-password.component';
import { OnboardingLanguageSelectorComponent } from '../components/onboarding-language-selector/onboarding-language-selector.component';
import { OnboardingSetupEndComponent } from '../components/onboarding-setup-end/onboarding-setup-end.component';
import { OnboardingTimezoneSelectorComponent } from '../components/onboarding-timezone-selector/onboarding-timezone-selector.component';
import { OnboardingUnitSelectorComponent } from '../components/onboarding-unit-selector/onboarding-unit-selector.component';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_SETUP_STEPS: OnboardingStep[] = [
  {
    title: 'setup-welcome',
    description: 'setup-welcome-desc',
  },
  {
    title: 'select-language',
    component: OnboardingLanguageSelectorComponent,
  },
  {
    title: 'select-timezone',
    component: OnboardingTimezoneSelectorComponent,
  },
  {
    title: 'select-unit',
    component: OnboardingUnitSelectorComponent,
  },
  {
    title: 'set-admin-password',
    component: OnboardingAdminPasswordComponent,
  },
  {
    title: 'finish',
    component: OnboardingSetupEndComponent,
  },
];
