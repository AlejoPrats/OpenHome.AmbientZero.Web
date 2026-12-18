import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_NAVBAR_TOUR_STEPS: OnboardingStep[] = [
  {
    target: 'nav-temperature-chart',
    title: 'temperature-chart-nav',
    navigateTo: '/',
    description: 'temperature-chart-nav-desc',
    position: 'right',
  },
  {
    target: 'nav-sensors',
    title: 'sensors-nav',
    navigateTo: '/',
    description: 'sensors-nav-desc',
    position: 'right',
  },
  {
    target: 'nav-basic-settings',
    title: 'basic-settings-nav',
    navigateTo: '/',
    description: 'basic-settings-nav-desc',
    position: 'right',
  },
  {
    target: 'nav-advanced-settings',
    title: 'advanced-settings-nav',
    navigateTo: '/',
    description: 'advanced-settings-nav-desc',
    position: 'right',
  },
  {
    target: 'nav-help',
    title: 'help-nav',
    navigateTo: '/',
    description: 'help-nav-desc',
    position: 'right',
  },
];
