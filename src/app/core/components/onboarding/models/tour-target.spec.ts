import { ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS } from '../steps/onboarding_advanced_settings_tour_steps';
import { ONBOARDING_BASIC_SETTINGS_TOUR_STEPS } from '../steps/onboarding_basic_settings_tour_steps';
import { ONBOARDING_COMPLETE_TOUR_STEPS } from '../steps/onboarding_complete_tour_steps';
import { ONBOARDING_NAVBAR_TOUR_STEPS } from '../steps/onboarding_navbar_tour_steps';
import { ONBOARDING_SENSORS_TOUR_STEPS } from '../steps/onboarding_sensors_tour_steps';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { ONBOARDING_TEMPERATURE_CHART_TOUR_STEPS } from '../steps/onboarding_temperature_chart_tour_steps';
import { TOUR_TARGETS } from './tour-target';

describe('TOUR_TARGETS', () => {
  it('should have a step that uses every target', () => {
    const steps = [
      ...ONBOARDING_SETUP_STEPS,
      ...ONBOARDING_COMPLETE_TOUR_STEPS,
      ...ONBOARDING_ADVANCED_SETTINGS_TOUR_STEPS,
      ...ONBOARDING_BASIC_SETTINGS_TOUR_STEPS,
      ...ONBOARDING_NAVBAR_TOUR_STEPS,
      ...ONBOARDING_SENSORS_TOUR_STEPS,
      ...ONBOARDING_TEMPERATURE_CHART_TOUR_STEPS,
    ];
    const usedTargets = new Set(steps.map((step) => step.target));

    expect(TOUR_TARGETS.filter((target) => !usedTargets.has(target))).toEqual([]);
  });
});
