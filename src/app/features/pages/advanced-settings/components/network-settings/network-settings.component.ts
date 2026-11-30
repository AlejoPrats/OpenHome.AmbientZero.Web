import { Component, effect, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';
import { TuiDropdownMobile } from '@taiga-ui/addon-mobile';
import { TuiButton, TuiDropdown, TuiError, TuiInput, TuiTextfieldComponent } from '@taiga-ui/core';
import { TuiComboBox, TuiDataListWrapper, TuiInputNumber } from '@taiga-ui/kit';
import { AccessPointSettingsResponse } from '../../../../../shared/interfaces/access-point-settings-response';
import { PasswordStrengthComponent } from '../../../../../shared/components/password-strength/password-strength.component';
import { AdvancedSettingsService } from 'app/shared/services/advanced-settings.service';
import { NetworkUpdateRequest } from 'app/shared/models/network-update-request';
import { NotificationService } from 'app/core/services/notification-service.service';

const DEFAULT_CHANNEL = 6;
const DEFAULT_COUNTRY = 'GB';
const MIN_CHANNEL = 1;
const MAX_CHANNEL = 11;

@Component({
  selector: 'app-network-settings',
  imports: [
    FormsModule,
    TuiButton,
    TuiInput,
    TuiTextfieldComponent,
    TuiDataListWrapper,
    TuiDropdown,
    TuiError,
    TuiDropdownMobile,
    TuiComboBox,
    TuiInputNumber,
    PasswordStrengthComponent,
    TranslocoModule,
  ],
  providers: [provideTranslocoScope({ scope: 'pages/network-settings', alias: 'networkSettings' })],
  templateUrl: './network-settings.component.html',
  styleUrl: './network-settings.component.less',
})
export class NetworkSettingsComponent implements OnInit {
  protected selectedSecurity = signal<string>('');
  protected ApSecurityList = ['Open', 'Password Protected(WPA2-TKIP)'];
  protected readonly minChannel = MIN_CHANNEL;
  protected readonly maxChannel = MAX_CHANNEL;
  protected data = input.required<AccessPointSettingsResponse>();
  private advancedSettingsService = inject(AdvancedSettingsService);
  private readonly notificationService = inject(NotificationService);

  constructor() {
    effect(() => {
      const label = this.selectedSecurity();
      const index = this.ApSecurityList.indexOf(label);

      if (index !== -1) {
        if (index == 0) {
          this.data().accessPointPassword = '';
        }

        this.data().accessPointSecurity = index;
      }
    });
  }

  ngOnInit() {
    this.selectedSecurity.set(this.ApSecurityList[this.data().accessPointSecurity]);
    this.data().channel ??= DEFAULT_CHANNEL;
    this.data().country ??= DEFAULT_COUNTRY;
  }

  protected isChannelValid(): boolean {
    const channel = this.data().channel ?? NaN;
    return Number.isInteger(channel) && channel >= MIN_CHANNEL && channel <= MAX_CHANNEL;
  }

  protected saveNetworkSettings() {
    const networkSettingsRequest = new NetworkUpdateRequest(
      this.data().accessPointName,
      this.data().accessPointPassword,
      this.data().channel ?? DEFAULT_CHANNEL,
      (this.data().country ?? DEFAULT_COUNTRY).toUpperCase(),
      this.data().accessPointSecurity,
    );
    this.advancedSettingsService.updateNetowrkSettings(networkSettingsRequest).subscribe({
      next: () => {
        this.notificationService
          .Message('Network Settings Saved Successfully', 'Success')
          .SuccessType()
          .BottomRight()
          .Show();
      },
      error: () => {
        this.notificationService
          .Message('Failed To Save Network Settings', 'Error')
          .ErrorType()
          .BottomRight()
          .Show();
      },
    });
  }
}
