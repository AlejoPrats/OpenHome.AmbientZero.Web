import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BatteryIconComponent } from './battery-icon.component';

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
});
