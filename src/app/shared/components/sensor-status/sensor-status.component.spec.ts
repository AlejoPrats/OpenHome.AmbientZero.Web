import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SensorStatusComponent } from './sensor-status.component';
import { SensorStatusResponse } from 'app/shared/interfaces/sensor-status-response';

describe('SensorStatusComponent', () => {
  let component: SensorStatusComponent;
  let fixture: ComponentFixture<SensorStatusComponent>;

  const sensorStatus: SensorStatusResponse = {
    battery: 0,
    isMigrated: false,
    isSignaling: false,
    network: 0,
    severity: 0,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SensorStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SensorStatusComponent);
    fixture.componentRef.setInput('sensorStatus', sensorStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    state          | status                   | highlight
    ${'signaling'} | ${{ isSignaling: true }} | ${'.signaling'}
    ${'imported'}  | ${{ isMigrated: true }}  | ${'.enabled'}
  `('should highlight a sensor that is $state', ({ status, highlight }) => {
    expect(fixture.nativeElement.querySelector(highlight)).toBeNull();

    fixture.componentRef.setInput('sensorStatus', { ...sensorStatus, ...status });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(highlight)).not.toBeNull();
  });
});
