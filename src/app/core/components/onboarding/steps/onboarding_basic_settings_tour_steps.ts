import { APPLICATION_BASIC_SETTINGS_FIXTURE } from '../fixtures/application_basic_settings_fixture';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_BASIC_SETTINGS_TOUR_STEPS: OnboardingStep[] = [
  {
    title: 'basic-settings',
    navigateTo: '/settings',
    description: 'advanced-settings-desc',
    position: 'right',
  },
  {
    element: '#timezone-table',
    title: 'timezone',
    navigateTo: '/settings',
    data: APPLICATION_BASIC_SETTINGS_FIXTURE,
    description: 'temperature-chart-desc',
    position: 'right',
  },
  {
    element: '#display-unit-table',
    title: 'display-unit',
    navigateTo: '/settings',
    description: 'sensors-desc',
    position: 'right',
  },
  {
    element: '#tour-table',
    title: 'tour',
    navigateTo: '/settings',
    description: 'basic-settings-desc',
    position: 'right',
  },
];
