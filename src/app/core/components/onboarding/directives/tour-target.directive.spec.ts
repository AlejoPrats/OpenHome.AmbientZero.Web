import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TourTargetDirective } from './tour-target.directive';

@Component({
  imports: [TourTargetDirective],
  template: `<button appTourTarget="nav-help">Help</button>`,
})
class HostComponent {}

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
