import { TourTarget } from '../models/tour-target';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_NAVBAR_TOUR_STEPS: OnboardingStep[] = [
  {
    target: TourTarget.NavTemperatureChart,
    title: 'temperature-chart-nav',
    navigateTo: '/',
    description: 'temperature-chart-nav-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavSensors,
    title: 'sensors-nav',
    navigateTo: '/',
    description: 'sensors-nav-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavBasicSettings,
    title: 'basic-settings-nav',
    navigateTo: '/',
    description: 'basic-settings-nav-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavAdvancedSettings,
    title: 'advanced-settings-nav',
    navigateTo: '/',
    description: 'advanced-settings-nav-desc',
    position: 'right',
  },
  {
    target: TourTarget.NavHelp,
    title: 'help-nav',
    navigateTo: '/',
    description: 'help-nav-desc',
    position: 'right',
  },
];
