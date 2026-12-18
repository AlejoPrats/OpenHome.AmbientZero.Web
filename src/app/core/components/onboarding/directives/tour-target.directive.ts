import { Directive, input } from '@angular/core';
import { TourTarget } from '../models/tour-target';

@Directive({
  selector: '[appTourTarget]',
  host: { '[attr.data-tour]': 'appTourTarget()' },
})
export class TourTargetDirective {
  appTourTarget = input.required<TourTarget>();
}
