import { Component, input } from '@angular/core';
import { BatteryStatus } from 'app/shared/enums/battery-status.enum';
import { IconComponent } from '../../icon/icon.component';
import { IconName } from '../../icon/icon-name.enum';

@Component({
  selector: 'app-battery-icon',
  imports: [IconComponent],
  templateUrl: './battery-icon.component.html',
  styleUrl: './battery-icon.component.less',
})
export class BatteryIconComponent {
  readonly batteryStatus = input.required<number>();
  readonly size = input<'small' | 'medium' | 'large'>('medium');
  protected readonly batteryStatusName = BatteryStatus;
  protected readonly iconName = IconName;
}
