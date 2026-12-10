import { InjectionToken } from '@angular/core';
import type { driver } from 'driver.js';

export const DRIVER_LOADER = new InjectionToken<() => Promise<typeof driver>>('DRIVER_LOADER', {
  factory: () => () => import('driver.js').then((module) => module.driver),
});
