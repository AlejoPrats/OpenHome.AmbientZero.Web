import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLinkWithHref } from '@angular/router';
import { TuiTable } from '@taiga-ui/addon-table';
import { map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SensorInformationResponse } from '../../../shared/interfaces/sensor-information-response';
import { tuiCreateTimePeriods, TuiDataListWrapper, TuiInputTime, TuiSwitch } from '@taiga-ui/kit';
import { DatePipe, DecimalPipe } from '@angular/common';
import {
  TuiButton,
  TuiFilterByInputOptions,
  TuiFilterByInputPipe,
  TuiExpand,
  TuiError,
  TuiNotificationService,
} from '@taiga-ui/core';
import { TuiTime } from '@taiga-ui/cdk';
import { SensorService } from '../../../shared/services/sensor.service';
import { NameUpdateRequest } from '../../../shared/models/name-update-request';
import { SensorUpdateRequest } from '../../../shared/models/sensor-update-request';
import { BreadcrumbService } from '../../../core/services/breadcrumb.service';
import { AdditionalPageInformationService } from '../../../core/services/additional-page-information.service';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { toTemperatureTendencyPipe } from '../../../shared/pipes/temperatureTendency.pipe';
import { BatteryIconComponent } from 'app/shared/components/sensor-status/battery-icon/battery-icon.component';
import { NetworkIconComponent } from 'app/shared/components/sensor-status/network-icon/network-icon.component';
import { IconComponent } from 'app/shared/components/icon/icon.component';
import { IconName } from 'app/shared/components/icon/icon-name.enum';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { PolymorpheusComponent } from '@taiga-ui/polymorpheus';
import { SensorRenameModalComponent } from 'app/shared/components/sensor-rename-modal/sensor-rename-modal.component';

@Component({
  selector: 'app-sensor-detail',
  imports: [
    DatePipe,
    DecimalPipe,
    TuiTable,
    TuiSwitch,
    FormsModule,
    TuiDataListWrapper,
    TuiFilterByInputPipe,
    TuiInputTime,
    TuiButton,
    TuiExpand,
    TuiError,
    RouterLinkWithHref,
    TranslocoModule,
    toTemperatureTendencyPipe,
    BatteryIconComponent,
    NetworkIconComponent,
    IconComponent,
  ],
  providers: [provideTranslocoScope({ scope: 'pages/sensor-detail', alias: 'sensor' })],
  templateUrl: './sensor-detail.component.html',
  styleUrl: './sensor-detail.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SensorDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly sensorService = inject(SensorService);
  private readonly breadcrumbService = inject(BreadcrumbService);
  protected readonly additionalPageInformationService = inject(AdditionalPageInformationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly notificationService = inject(TuiNotificationService);
  private readonly dialog = inject(TuiResponsiveDialogService);
  protected iconName = IconName;
  protected changeNameModalOpen = false;
  protected tempSensorVirtualName: string = '';
  protected disableStartTime: TuiTime | null = null;
  protected disableEndTime: TuiTime | null = null;

  protected readonly sensorInformation = toSignal(
    this.route.data.pipe(
      map(({ sensorInformation }) => sensorInformation as SensorInformationResponse),
    ),
    { initialValue: null },
  );

  ngOnInit(): void {
    this.breadcrumbService.addBreadcrumb('siteLayout.edit-sensor');
    this.breadcrumbService.addTextBreadcrumb(
      this.sensorInformation()?.deviceVirtualName ?? this.sensorInformation()!.deviceId,
    );
    this.additionalPageInformationService.clearAdditionalInformation();
    this.disableStartTime = fromApiTime(this.sensorInformation()?.sensorSetting?.disableStartTime);
    this.disableEndTime = fromApiTime(this.sensorInformation()?.sensorSetting?.disableEndTime);
  }

  protected items: readonly TuiTime[] = [...tuiCreateTimePeriods(0, 23, [0, 15, 30, 45])];

  protected readonly filter: TuiFilterByInputOptions<TuiTime>['filter'] = (items, query) =>
    items.filter((time) => time.toString('HH:MM').startsWith(query));

  protected showNameUpdateDialog() {
    const virtualName = this.tempSensorVirtualName.trim();
    this.dialog
      .open<NameUpdateRequest>(new PolymorpheusComponent(SensorRenameModalComponent), {
        label: translate('sensor-list.merge-sensors'),
        closable: true,
        dismissible: true,
        size: 'm',
        data: new NameUpdateRequest(this.sensorInformation()!.deviceId, virtualName),
      })
      .subscribe({
        next: (result) => {
          this.sensorInformation()!.deviceVirtualName = result.virtualName;
          this.cdr.detectChanges();
        },
      });
  }

  protected saveSensorSettings() {
    const sensor = this.sensorInformation()!;
    this.sensorService
      .saveSensorSettings(
        new SensorUpdateRequest(
          sensor.deviceId,
          sensor.sensorSetting.isLightEnabled,
          sensor.sensorSetting.isScheduled,
          sensor.sensorSetting.isScheduled ? toApiTime(this.disableStartTime) : null,
          sensor.sensorSetting.isScheduled ? toApiTime(this.disableEndTime) : null,
        ),
      )
      .subscribe({
        next: () => {
          this.notificationService
            .open(translate('sensor.settings-saved'), {
              label: translate('sensor.notification'),
              appearance: 'positive',
              block: 'end',
              inline: 'end',
              autoClose: 5000,
            })
            .subscribe();
        },
      });
  }
}

export const toApiTime = (t: TuiTime | string | null): string | null => {
  if (!t) {
    return null;
  }

  return typeof t === 'string' ? `${t}:00` : `${t.toString('HH:MM')}:00`;
};

export const fromApiTime = (t: string | undefined): TuiTime | null => {
  if (!t) {
    return null;
  }

  const [hours, minutes] = t.split(':').map(Number);

  return Number.isNaN(hours) || Number.isNaN(minutes) ? null : new TuiTime(hours, minutes);
};
