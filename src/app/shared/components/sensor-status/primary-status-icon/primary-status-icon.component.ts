import { Component, input } from '@angular/core';
import { IconName } from '../../icon/icon-name.enum';
import { SensorPrimaryStatus } from 'app/shared/enums/sensor-primary-status.enum';
import { IconComponent } from '../../icon/icon.component';
import { TuiHintDirective } from '@taiga-ui/core';
import { mapIconName } from '../../icon/icon-mapper';
import { BatteryIconComponent } from '../battery-icon/battery-icon.component';
import { SensorStatusResponse } from 'app/shared/interfaces/sensor-status-response';
import { NetworkIconComponent } from '../network-icon/network-icon.component';
import { BatteryStatus } from 'app/shared/enums/battery-status.enum';

@Component({
  selector: 'app-primary-status-icon',
  imports: [IconComponent, TuiHintDirective, BatteryIconComponent, NetworkIconComponent],
  templateUrl: './primary-status-icon.component.html',
  styleUrl: './primary-status-icon.component.less',
})
export class PrimaryStatusIconComponent {
  readonly sensorStatus = input.required<SensorStatusResponse>();
  protected readonly mappedIconName = (iconName: IconName) => mapIconName(iconName);
  protected readonly iconName = IconName;
  protected readonly sensorPrimaryStatus = SensorPrimaryStatus;
  protected readonly batteryStatus = BatteryStatus;

  protected getHintTitle(): string {
    if (this.sensorStatus().severity == this.sensorPrimaryStatus.Unknown) {
      return 'Unknown State';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.Reporting) {
      return 'Sensor Ok';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.Stale) {
      return 'Sensor Stale';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.LowBattery) {
      return 'Sensor has Low Battery';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.NoBattery) {
      return 'Sensor Ran Out Of Battery';
    }

    return 'Unknown';
  }

  protected getHintDescription(): string {
    if (this.sensorStatus().severity == this.sensorPrimaryStatus.Unknown) {
      if (this.sensorStatus().isMigrated) {
        return 'This Sensor was imported so it will not report since its not asociated to any sensor, thats why the status is Unknown, you should merge this sensor with anotherone to set the old values into the new sensor';
      } else {
        return 'Unknown State';
      }
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.Reporting) {
      return 'The sensor is reporting and with enouthg battery, there is nothing you should do!';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.Stale) {
      return "The sensor has stopped reporting for some time, you might need to check the reasons, sometimes can be that the sensor cannot connect to the node due to interference over the air, or sometimes the battery is failing before reaching the 'dead' point, to test that, you can go to the sensor and press the reset button, if it turns on the lights is just an issue with the network";
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.LowBattery) {
      return 'The sensor is reporting ok but its running out of battery, consider swapping or rechargin the battery of the sensor';
    } else if (this.sensorStatus().severity == this.sensorPrimaryStatus.NoBattery) {
      return 'The sensor has run out of battery and stopped reporting, you should swap or recharge the battery';
    }

    return 'Unknown';
  }
}
