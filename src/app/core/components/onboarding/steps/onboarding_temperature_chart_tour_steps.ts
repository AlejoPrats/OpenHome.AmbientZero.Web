import { TourTarget } from '../models/tour-target';
import { TEMPERATURE_CHART_FIXTURE } from '../fixtures/temperature-chart-fixture';
import { OnboardingStep } from '../models/onboarding-step';

export const ONBOARDING_TEMPERATURE_CHART_TOUR_STEPS: OnboardingStep[] = [
  {
    target: TourTarget.NavTemperatureChart,
    title: 'temperature-chart',
    description: 'temperature-chart-desc',
    navigateTo: '/chart',
    data: TEMPERATURE_CHART_FIXTURE,
    position: 'right',
  },
  {
    target: TourTarget.ChartCanvas,
    title: 'temperature-chart-canvas',
    description: 'temperature-chart-canvas-desc',
    navigateTo: '/chart',
    canInteract: true,
    position: 'right',
  },
  {
    target: TourTarget.ChartControls,
    title: 'temperature-chart-controls',
    description: 'temperature-chart-controls-desc',
    navigateTo: '/chart',
    position: 'right',
  },
  {
    target: TourTarget.ChartPreviousDay,
    title: 'temperature-chart-previous-day',
    description: 'temperature-chart-previous-day-desc',
    navigateTo: '/chart',
    position: 'right',
  },
  {
    target: TourTarget.ChartNextDay,
    title: 'temperature-chart-next-day',
    description: 'temperature-chart-next-day-desc',
    navigateTo: '/chart',
    position: 'right',
  },
  {
    target: TourTarget.ChartDatePicker,
    title: 'temperature-chart-date-picker',
    description: 'temperature-chart-date-picker-desc',
    data: TEMPERATURE_CHART_FIXTURE,
    navigateTo: '/chart',
    position: 'right',
  },
];
