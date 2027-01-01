import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { TuiButton, TuiCheckbox, TuiDialogContext, tuiItemsHandlersProvider } from '@taiga-ui/core';
import {
  TUI_CONFIRM,
  TuiChevron,
  TuiConfirmData,
  TuiDataListWrapper,
  TuiSelect,
} from '@taiga-ui/kit';
import { injectContext } from '@taiga-ui/polymorpheus';
import { NotificationService } from 'app/core/services/notification-service.service';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';
import { MergeSensors } from 'app/shared/models/merge-sensors';
import { MergeSensorsRequest } from 'app/shared/models/merge-sensors-request';
import { SensorService } from 'app/shared/services/sensor.service';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-merge-sensors-modal',
  imports: [
    FormsModule,
    TuiChevron,
    TuiDataListWrapper,
    TuiSelect,
    TuiButton,
    TuiCheckbox,
    TranslocoModule,
  ],
  templateUrl: './merge-sensors-modal.component.html',
  styleUrl: './merge-sensors-modal.component.less',
  providers: [
    provideTranslocoScope({ scope: 'components/merge-sensors-modal', alias: 'mergeSensors' }),
    tuiItemsHandlersProvider({
      stringify: signal((x: SensorInformationResponse) =>
        x.isMigrated
          ? `${x.deviceVirtualName ?? x.deviceId} (*)`
          : (x.deviceVirtualName ?? x.deviceId),
      ),
      identityMatcher: signal(
        (a: SensorInformationResponse, b: SensorInformationResponse) => a.id === b.id,
      ),
    }),
  ],
})
export class MergeSensorsModalComponent {
  protected readonly context = injectContext<TuiDialogContext<void, MergeSensors>>();
  protected sensors: SensorInformationResponse[] = [];
  protected value: SensorInformationResponse | null = null;
  protected isForceMerge: boolean = this.context.data.isForceMerge;

  private readonly dialog = inject(TuiResponsiveDialogService);
  private readonly sensorService = inject(SensorService);
  private readonly notificationService = inject(NotificationService);

  constructor() {
    this.getSensorsForList(this.context.data.isForceMerge);
  }

  submit() {
    const names = {
      source: this.context.data.sensorName,
      target: this.value?.deviceVirtualName ?? this.value?.deviceId,
    };
    const data: TuiConfirmData = {
      content: `
      <p>${translate('mergeSensors.confirm-description', names)}</p>
      <p>${translate('mergeSensors.confirm-question')}</p>`,
      yes: translate('mergeSensors.yes'),
      no: translate('mergeSensors.no'),
    };

    this.dialog
      .open<boolean>(TUI_CONFIRM, {
        label: translate('mergeSensors.confirm-title', names),
        size: 'm',
        data,
      })
      .subscribe((result) => {
        if (result) {
          this.sensorService
            .mergeSensors(new MergeSensorsRequest(this.context.data.sensorId, this.value!.deviceId))
            .subscribe({
              next: () => {
                this.notificationService
                  .Message(
                    translate('mergeSensors.merged', names),
                    translate('mergeSensors.success'),
                  )
                  .SuccessType()
                  .BottomRight()
                  .Show();
                this.context.completeWith();
              },
              error: () => {
                this.notificationService
                  .Message(
                    translate('mergeSensors.not-merged', names),
                    translate('mergeSensors.error'),
                  )
                  .ErrorType()
                  .BottomRight()
                  .Show();
              },
            });
        }
      });
  }

  getSensorsForList(value: boolean) {
    if (value) {
      this.sensors = this.context.data.sensorsList;
    } else {
      this.sensors = this.context.data.sensorsList.filter((sensor) => !sensor.isMigrated);
    }
  }
}
