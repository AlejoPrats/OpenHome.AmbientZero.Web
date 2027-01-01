import { Component, input } from '@angular/core';
import { SensorStatusResponse } from 'app/shared/interfaces/sensor-status-response';
import { PrimaryStatusIconComponent } from './primary-status-icon/primary-status-icon.component';
import { IconComponent } from '../icon/icon.component';
import { IconName } from '../icon/icon-name.enum';
import { TuiHintDirective } from '@taiga-ui/core';

@Component({
  selector: 'app-sensor-status',
  imports: [PrimaryStatusIconComponent, IconComponent, TuiHintDirective],
  templateUrl: './sensor-status.component.html',
  styleUrl: './sensor-status.component.less',
})
export class SensorStatusComponent {
  readonly iconName = IconName;
  readonly sensorStatus = input.required<SensorStatusResponse>();
}
