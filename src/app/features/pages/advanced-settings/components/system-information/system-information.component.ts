import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { TuiTable } from '@taiga-ui/addon-table';
import { TuiButton, TuiExpand, TuiIcon, TuiLink, TuiTitle, TuiHintDirective } from '@taiga-ui/core';
import { TuiChevron } from '@taiga-ui/kit';
import { TuiCard, TuiHeader } from '@taiga-ui/layout';
import { NotificationService } from 'app/core/services/notification-service.service';
import { DeviceStatusResult } from 'app/shared/interfaces/device-status-result';
import { SystemService } from 'app/shared/services/system.service';
import { TourTargetDirective } from 'app/core/components/onboarding/directives/tour-target.directive';

interface StatusIndicator {
  className: string;
  label: string;
}

const parseMebibytes = (value: string | undefined): number | null => {
  const mebibytes = Number(value?.replace(' MiB', ''));
  return value === undefined || Number.isNaN(mebibytes) ? null : mebibytes;
};

@Component({
  selector: 'app-system-information',
  imports: [
    TuiButton,
    TuiCard,
    TuiChevron,
    TuiExpand,
    TuiHeader,
    TuiIcon,
    TuiLink,
    TuiTable,
    TuiTitle,
    TuiHintDirective,
    TranslocoModule,
    TourTargetDirective,
  ],
  providers: [
    provideTranslocoScope({ scope: 'pages/system-information', alias: 'systemInformation' }),
  ],
  templateUrl: './system-information.component.html',
  styleUrl: './system-information.component.less',
})
export class SystemInformationComponent {
  protected readonly TourTarget = TourTarget;
  protected data = input.required<DeviceStatusResult | null>();
  protected readonly systemStatus = linkedSignal(() => this.data());
  private readonly systemService = inject(SystemService);
  private readonly notificationService = inject(NotificationService);
  public readonly ramCollapsed = signal(true);
  public readonly swapCollapsed = signal(true);
  public readonly cpuCollapsed = signal(true);
  private readonly unknownStatus: StatusIndicator = {
    className: 'status-unknown',
    label: 'systemInformation.not-available',
  };

  protected readonly details = computed(() => {
    const systemStatus = this.systemStatus();
    return {
      ramAvailable: systemStatus?.memory.available,
      ramFree: systemStatus?.memory.free,
      swapUsed: systemStatus?.swap.used,
      cpuTemperature: systemStatus?.cpu.temperature,
    };
  });

  protected readonly ramStatus = computed<StatusIndicator>(() => {
    const freeRam = parseMebibytes(this.systemStatus()?.memory.free);
    if (freeRam === null) {
      return this.unknownStatus;
    }
    if (freeRam >= 70) {
      return { className: 'status-good', label: 'systemInformation.nominal' };
    }
    if (freeRam > 30) {
      return { className: 'status-warning', label: 'systemInformation.low' };
    }
    return { className: 'status-risk', label: 'systemInformation.very-low' };
  });

  protected readonly swapStatus = computed<StatusIndicator>(() => {
    const usedSwap = parseMebibytes(this.systemStatus()?.swap.used);
    if (usedSwap === null) {
      return this.unknownStatus;
    }
    if (usedSwap === 0) {
      return { className: 'status-good', label: 'systemInformation.nominal' };
    }
    if (usedSwap <= 30) {
      return { className: 'status-warning', label: 'systemInformation.some-swap' };
    }
    return { className: 'status-risk', label: 'systemInformation.swap-warning' };
  });

  protected readonly cpuStatus = computed<StatusIndicator>(() => {
    const cpuTemperature = this.systemStatus()?.cpu.temperature;
    if (cpuTemperature === undefined) {
      return this.unknownStatus;
    }
    if (cpuTemperature < 50) {
      return { className: 'status-good', label: 'systemInformation.nominal' };
    }
    if (cpuTemperature < 65) {
      return { className: 'status-warning', label: 'systemInformation.warm' };
    }
    return { className: 'status-risk', label: 'systemInformation.overheating' };
  });

  private getSystemInformation() {
    this.systemService.getSystemInformation().subscribe({
      next: (result) => {
        this.systemStatus.set(result);
      },
      error: () => {
        this.notificationService
          .Message(
            translate('systemInformation.status-failed'),
            translate('systemInformation.error'),
          )
          .ErrorType()
          .BottomRight()
          .Show();
      },
    });
  }

  protected cleanCache() {
    this.systemService.clearCache().subscribe({
      next: () => {
        this.notificationService
          .Message(
            translate('systemInformation.cache-cleared'),
            translate('systemInformation.success'),
          )
          .SuccessType()
          .BottomRight()
          .Show();
        this.getSystemInformation();
      },
      error: () => {
        this.notificationService
          .Message(
            translate('systemInformation.cache-failed'),
            translate('systemInformation.error'),
          )
          .ErrorType()
          .BottomRight()
          .Show();
      },
    });
  }
}
