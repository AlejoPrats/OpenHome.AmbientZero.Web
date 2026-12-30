import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrimaryStatusIconComponent } from './primary-status-icon.component';
import { SensorStatusResponse } from 'app/shared/interfaces/sensor-status-response';

describe('PrimaryStatusIconComponent', () => {
  let component: PrimaryStatusIconComponent;
  let fixture: ComponentFixture<PrimaryStatusIconComponent>;

  const sensorStatus: SensorStatusResponse = {
    battery: 0,
    isMigrated: false,
    isSignaling: false,
    network: 0,
    severity: 0,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrimaryStatusIconComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PrimaryStatusIconComponent);
    fixture.componentRef.setInput('sensorStatus', sensorStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
