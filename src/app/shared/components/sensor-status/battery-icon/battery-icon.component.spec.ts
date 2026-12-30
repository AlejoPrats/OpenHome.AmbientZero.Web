import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { BatteryIconComponent } from './battery-icon.component';
import { IconComponent } from '../../icon/icon.component';
import { IconName } from '../../icon/icon-name.enum';
import { BatteryStatus } from 'app/shared/enums/battery-status.enum';

describe('BatteryIconComponent', () => {
  let component: BatteryIconComponent;
  let fixture: ComponentFixture<BatteryIconComponent>;
  const batteryStatus: number = 0;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BatteryIconComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BatteryIconComponent);
    fixture.componentRef.setInput('batteryStatus', batteryStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    state         | status                    | icon
    ${'unknown'}  | ${BatteryStatus.Unknown}  | ${IconName.BatteryUnknown}
    ${'ok'}       | ${BatteryStatus.Ok}       | ${IconName.BatteryFull}
    ${'low'}      | ${BatteryStatus.Low}      | ${IconName.BatteryLow}
    ${'critical'} | ${BatteryStatus.Critical} | ${IconName.BatteryCritical}
  `('should show the icon of a battery that is $state', ({ status, icon }) => {
    fixture.componentRef.setInput('batteryStatus', status);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(IconComponent)).componentInstance.name()).toBe(
      icon,
    );
  });
});
