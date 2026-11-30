import { Component, computed, effect, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  provideTranslocoScope,
  translate,
  TranslocoModule,
  translateSignal,
} from '@jsverse/transloco';
import { TuiDropdownMobile } from '@taiga-ui/addon-mobile';
import { TuiButton, TuiDropdown, TuiInput, TuiTextfieldComponent } from '@taiga-ui/core';
import { TuiComboBox, TuiDataListWrapper } from '@taiga-ui/kit';
import { AccessPointSettingsResponse } from '../../../../../shared/interfaces/access-point-settings-response';
import { PasswordStrengthComponent } from '../../../../../shared/components/password-strength/password-strength.component';
import { AdvancedSettingsService } from 'app/shared/services/advanced-settings.service';
import { NetworkUpdateRequest } from 'app/shared/models/network-update-request';
import { NotificationService } from 'app/core/services/notification-service.service';

@Component({
  selector: 'app-network-settings',
  imports: [
    FormsModule,
    TuiButton,
    TuiInput,
    TuiTextfieldComponent,
    TuiDataListWrapper,
    TuiDropdown,
    TuiDropdownMobile,
    TuiComboBox,
    PasswordStrengthComponent,
    TranslocoModule,
  ],
  providers: [provideTranslocoScope('pages/network-settings')],
  templateUrl: './network-settings.component.html',
  styleUrl: './network-settings.component.less',
})
export class NetworkSettingsComponent implements OnInit {
  protected readonly securityOptions = [0, 1];
  protected readonly selectedSecurity = signal<number | null>(null);
  private readonly openName = translateSignal('open');
  private readonly passwordProtectedName = translateSignal('password-protected');
  protected readonly securityName = computed(() => {
    const names = [this.openName(), this.passwordProtectedName()];
    return (security: number) => names[security];
  });
  protected data = input.required<AccessPointSettingsResponse>();
  private advancedSettingsService = inject(AdvancedSettingsService);
  private readonly notificationService = inject(NotificationService);

  constructor() {
    effect(() => {
      const security = this.selectedSecurity();

      if (security !== null) {
        if (security === 0) {
          this.data().accessPointPassword = '';
        }

        this.data().accessPointSecurity = security;
      }
    });
  }

  ngOnInit() {
    this.selectedSecurity.set(this.data().accessPointSecurity);
  }

  protected saveNetworkSettings() {
    const networkSettingsRequest = new NetworkUpdateRequest(
      this.data().accessPointName,
      this.data().accessPointPassword,
      6,
      'GB',
      this.data().accessPointSecurity,
    );
    this.advancedSettingsService.updateNetowrkSettings(networkSettingsRequest).subscribe({
      next: () => {
        this.notificationService
          .Message(
            translate('pagesNetworkSettings.saved'),
            translate('pagesNetworkSettings.success'),
          )
          .SuccessType()
          .BottomRight()
          .Show();
      },
      error: () => {
        this.notificationService
          .Message(
            translate('pagesNetworkSettings.not-saved'),
            translate('pagesNetworkSettings.error'),
          )
          .ErrorType()
          .BottomRight()
          .Show();
      },
    });
  }
}
