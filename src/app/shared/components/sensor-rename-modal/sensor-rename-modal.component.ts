import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { TuiButton, TuiDialogContext, TuiError, TuiInput, TuiTextfield } from '@taiga-ui/core';
import { TuiDataListWrapper, TuiSelect } from '@taiga-ui/kit';
import { injectContext } from '@taiga-ui/polymorpheus';
import { NotificationService } from 'app/core/services/notification-service.service';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { SensorService } from 'app/shared/services/sensor.service';

@Component({
  selector: 'app-sensor-rename-modal',
  imports: [
    FormsModule,
    TuiDataListWrapper,
    TuiSelect,
    TuiButton,
    TuiError,
    TuiTextfield,
    TuiInput,
    TranslocoModule,
  ],
  providers: [provideTranslocoScope({ scope: 'pages/sensor-detail', alias: 'sensor' })],
  templateUrl: './sensor-rename-modal.component.html',
  styleUrl: './sensor-rename-modal.component.less',
})
export class SensorRenameModalComponent {
  protected readonly context =
    injectContext<TuiDialogContext<NameUpdateRequest, NameUpdateRequest>>();
  protected readonly notificationService = inject(NotificationService);
  protected readonly sensorService = inject(SensorService);
  protected tempSensorVirtualName: string = '';

  submit() {
    const nameUpdateRequest = new NameUpdateRequest(
      this.context.data.deviceId,
      this.tempSensorVirtualName.trim(),
    );

    this.sensorService.updateSensorName(nameUpdateRequest).subscribe({
      next: () => {
        this.notificationService
          .Message(translate('sensor.name-saved'), translate('sensor.notification'))
          .SuccessType()
          .BottomRight()
          .Show();

        this.context.completeWith(nameUpdateRequest);
      },
    });
  }
}
