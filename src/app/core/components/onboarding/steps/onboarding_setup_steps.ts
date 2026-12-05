import { OnboardingAdminPasswordComponent } from '../components/onboarding-admin-password/onboarding-admin-password.component';
import { OnboardingLanguageSelectorComponent } from '../components/onboarding-language-selector/onboarding-language-selector.component';
import { OnboardingSetupEndComponent } from '../components/onboarding-setup-end/onboarding-setup-end.component';
import { OnboardingTimezoneSelectorComponent } from '../components/onboarding-timezone-selector/onboarding-timezone-selector.component';
import { OnboardingUnitSelectorComponent } from '../components/onboarding-unit-selector/onboarding-unit-selector.component';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_SETUP_STEPS: OnboardingStep[] = [
  {
    element: '#settings-button',
    title: 'setup-welcome',
    description: 'setup-welcome-desc',
    position: 'left',
  },
  {
    element: '#navbar-home',
    title: 'select-language',
    position: 'bottom',
    component: OnboardingLanguageSelectorComponent,
  },
  {
    element: '#navbar-home',
    title: 'select-timezone',
    position: 'bottom',
    component: OnboardingTimezoneSelectorComponent,
  },
  {
    element: '#navbar-home',
    title: 'select-unit',
    position: 'bottom',
    component: OnboardingUnitSelectorComponent,
  },
  {
    element: '#navbar-home',
    title: 'set-admin-password',
    position: 'bottom',
    component: OnboardingAdminPasswordComponent,
  },
  {
    element: '#navbar-home',
    title: 'finish',
    position: 'bottom',
    component: OnboardingSetupEndComponent,
  },
];
