import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { Component, effect, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { TuiDropdownMobile, TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import {
  TuiButton,
  TuiDropdown,
  TuiInput,
  TuiTextfieldComponent,
  TuiIcon,
  TuiHintDirective,
} from '@taiga-ui/core';
import { TuiComboBox, TuiDataListWrapper, TuiChevron } from '@taiga-ui/kit';
import { AccessPointSettingsResponse } from '../../../../../shared/interfaces/access-point-settings-response';
import { PasswordStrengthComponent } from '../../../../../shared/components/password-strength/password-strength.component';
import { AdvancedSettingsService } from 'app/shared/services/advanced-settings.service';
import { NetworkUpdateRequest } from 'app/shared/models/network-update-request';
import { NotificationService } from 'app/core/services/notification-service.service';
import { SystemService } from 'app/shared/services/system.service';
import { PolymorpheusComponent } from '@taiga-ui/polymorpheus';
import { NetworkScanModalComponent } from 'app/core/components/network-scan-modal/network-scan-modal.component';
import { TourTargetDirective } from 'app/core/components/onboarding/directives/tour-target.directive';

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
    TuiChevron,
    TuiIcon,
    TuiHintDirective,
    TranslocoModule,
    TourTargetDirective,
  ],
  providers: [provideTranslocoScope('pages/network-settings')],
  templateUrl: './network-settings.component.html',
  styleUrl: './network-settings.component.less',
})
export class NetworkSettingsComponent implements OnInit {
  protected readonly TourTarget = TourTarget;
  protected selectedSecurity = signal<string>('');
  protected ApSecurityList = ['open', 'password-protected'];
  protected data = input.required<AccessPointSettingsResponse>();
  private advancedSettingsService = inject(AdvancedSettingsService);
  private readonly notificationService = inject(NotificationService);
  private readonly systemService = inject(SystemService);
  private readonly dialog = inject(TuiResponsiveDialogService);
  protected selectedChannel = signal<number | null>(null);

  protected channels: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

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
    this.selectedChannel.set(this.data().accessPointChannel);
  }

  scanNetworkNoise() {
    this.systemService.scanNetworkNoise().subscribe({
      next: (result) => {
        this.dialog
          .open<number>(new PolymorpheusComponent(NetworkScanModalComponent), {
            label: translate('pagesNetworkSettings.wireless-noise'),
            closable: true,
            dismissible: true,
            size: 'm',
            data: result,
          })
          .subscribe({
            next: (result) => {
              this.selectedChannel.set(result);
            },
          });
      },
      error: () => {
        this.notificationService
          .Message(
            translate('pagesNetworkSettings.scan-failed'),
            translate('pagesNetworkSettings.error'),
          )
          .ErrorType()
          .BottomRight()
          .Show();
      },
    });
  }

  protected saveNetworkSettings() {
    const networkSettingsRequest = new NetworkUpdateRequest(
      this.data().accessPointName,
      this.data().accessPointPassword,
      this.selectedChannel(),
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
