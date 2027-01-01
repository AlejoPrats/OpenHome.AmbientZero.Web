import { Component, input } from '@angular/core';
import { IconName } from '../../icon/icon-name.enum';
import { NetworkStatus } from 'app/shared/enums/network-status.enum';
import { IconComponent } from '../../icon/icon.component';

@Component({
  selector: 'app-network-icon',
  imports: [IconComponent],
  templateUrl: './network-icon.component.html',
  styleUrl: './network-icon.component.less',
})
export class NetworkIconComponent {
  readonly networkStatus = input.required<number>();
  readonly size = input<'small' | 'medium' | 'large'>('medium');
  protected readonly networkStatusName = NetworkStatus;
  protected readonly iconName = IconName;
}
