import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TourTargetDirective } from './tour-target.directive';
import { TourTarget } from '../models/tour-target';

@Component({
  imports: [TourTargetDirective],
  template: `<button [appTourTarget]="TourTarget.NavHelp">Help</button>`,
})
class HostComponent {
  protected readonly TourTarget = TourTarget;
}

describe('TourTargetDirective', () => {
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    element = fixture.nativeElement.querySelector('button');
  });

  it('should name the element for the tour', () => {
    expect(element.getAttribute('data-tour')).toBe('nav-help');
  });
});
