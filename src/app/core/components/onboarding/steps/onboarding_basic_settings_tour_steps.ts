import { TourTarget } from '../models/tour-target';
import { APPLICATION_BASIC_SETTINGS_FIXTURE } from '../fixtures/application_basic_settings_fixture';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_BASIC_SETTINGS_TOUR_STEPS: OnboardingStep[] = [
  {
    target: TourTarget.NavTemperatureChart,
    title: 'temperature-chart',
    navigateTo: '/settings',
    data: APPLICATION_BASIC_SETTINGS_FIXTURE,
    description: 'temperature-chart-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavSensors,
    title: 'sensors',
    navigateTo: '/settings',
    description: 'sensors-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavBasicSettings,
    title: 'basic-settings',
    navigateTo: '/settings',
    description: 'basic-settings-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavAdvancedSettings,
    title: 'advanced-settings',
    navigateTo: '/settings',
    description: 'advanced-settings-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavHelp,
    title: 'help',
    navigateTo: '/settings',
    data: APPLICATION_BASIC_SETTINGS_FIXTURE,
    description: 'help-desc',
    position: 'right',
  },
];
