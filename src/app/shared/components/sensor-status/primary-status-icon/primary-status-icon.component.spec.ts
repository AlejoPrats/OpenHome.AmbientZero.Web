import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { PrimaryStatusIconComponent } from './primary-status-icon.component';
import { SensorStatusResponse } from 'app/shared/interfaces/sensor-status-response';
import { IconComponent } from '../../icon/icon.component';
import { IconName } from '../../icon/icon-name.enum';
import { SensorPrimaryStatus } from 'app/shared/enums/sensor-primary-status.enum';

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

  it.each`
    state               | status                            | icon
    ${'unknown'}        | ${SensorPrimaryStatus.Unknown}    | ${IconName.CircleDashed}
    ${'reporting'}      | ${SensorPrimaryStatus.Reporting}  | ${IconName.CircleCheck}
    ${'stale'}          | ${SensorPrimaryStatus.Stale}      | ${IconName.ClockExclamationPoint}
    ${'low on battery'} | ${SensorPrimaryStatus.LowBattery} | ${IconName.BatteryLow}
    ${'out of battery'} | ${SensorPrimaryStatus.NoBattery}  | ${IconName.BatteryCritical}
  `('should show the icon of a sensor that is $state', ({ status, icon }) => {
    fixture.componentRef.setInput('sensorStatus', { ...sensorStatus, severity: status });
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(IconComponent)).componentInstance.name()).toBe(
      icon,
    );
  });
});
