import { Type } from '@angular/core';
import { TourSide } from '../adapters/tour-driver.service';
import { TourTarget } from './tour-target';

export interface OnboardingStep {
  target?: TourTarget;
  title: string;
  description?: string;
  component?: Type<unknown>;
  tab?: TourTarget;
  canInteract?: boolean;
  data?: object;
  navigateTo?: string;
  position?: TourSide;
}
