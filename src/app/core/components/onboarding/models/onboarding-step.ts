import { Type } from '@angular/core';
import { TourSide } from '../adapters/tour-driver.service';

export interface OnboardingStep {
  element?: string;
  title: string;
  description?: string;
  component?: Type<unknown>;
  shouldClick?: boolean;
  canInteract?: boolean;
  data?: object;
  navigateTo?: string;
  position?: TourSide;
}
