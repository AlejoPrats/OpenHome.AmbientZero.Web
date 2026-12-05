import { OnboardingStep } from '../models/onboarding-step';
import { ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS } from './onboarding_advanced_settings_tour_steps';
import { ONBOARDING_SENSORS_TOUR_STEPS } from './onboarding_sensors_tour_steps';
import { ONBOARDING_TEMPERATURE_CHART_TOUR_STEPS } from './onboarding_temperature_chart_tour_steps';

describe('Onboarding page introductions', () => {
  let introductions: Record<string, OnboardingStep>;

  beforeEach(() => {
    introductions = {
      'Temperature Chart': ONBOARDING_TEMPERATURE_CHART_TOUR_STEPS[0],
      Sensors: ONBOARDING_SENSORS_TOUR_STEPS[0],
      'Advanced Settings': ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS[0],
    };
  });

  it.each`
    page                   | element
    ${'Temperature Chart'} | ${'#nav-temperature-chart'}
    ${'Sensors'}           | ${'#nav-sensors'}
    ${'Advanced Settings'} | ${'#nav-advanced-settings'}
  `(
    'should point the $page introduction at its sidebar link',
    ({ page, element }: { page: string; element: string }) => {
      expect(introductions[page].element).toBe(element);
    },
  );
});
