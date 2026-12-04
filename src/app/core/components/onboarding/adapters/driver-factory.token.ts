import { InjectionToken } from '@angular/core';
import { driver } from 'driver.js';

export const DRIVER_FACTORY = new InjectionToken<typeof driver>('DRIVER_FACTORY', {
  factory: () => driver,
});
