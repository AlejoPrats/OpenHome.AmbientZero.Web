import { Component, DestroyRef, DOCUMENT, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink, RouterModule } from '@angular/router';
import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  filter,
  fromEvent,
  map,
  merge,
  Observable,
  startWith,
  Subject,
  switchMap,
  timer,
} from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SensorInformationResponse } from '../../../shared/interfaces/sensor-information-response';
import { DatePipe, DecimalPipe } from '@angular/common';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { IconName } from '../../../shared/components/icon/icon-name.enum';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { TUI_CONFIRM, TuiConfirmData } from '@taiga-ui/kit';
import { SensorService } from '../../../shared/services/sensor.service';
import { BreadcrumbService } from '../../../core/services/breadcrumb.service';
import { AdditionalPageInformationService } from '../../../core/services/additional-page-information.service';
import { TuiButton, TuiDataList, TuiDropdown } from '@taiga-ui/core';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { PolymorpheusComponent } from '@taiga-ui/polymorpheus';
import { MergeSensorsModalComponent } from 'app/shared/components/merge-sensors-modal/merge-sensors-modal.component';
import { MergeSensors } from 'app/shared/models/merge-sensors';
import { toTemperatureTendencyPipe } from '../../../shared/pipes/temperatureTendency.pipe';
import { SensorStatusComponent } from 'app/shared/components/sensor-status/sensor-status.component';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { SensorRenameModalComponent } from 'app/shared/components/sensor-rename-modal/sensor-rename-modal.component';

const AUTO_REFRESH_MS = 20 * 60 * 1000;

@Component({
  selector: 'app-sensor-list',
  imports: [
    DatePipe,
    DecimalPipe,
    IconComponent,
    RouterLink,
    RouterModule,
    TuiButton,
    TuiDataList,
    TuiDropdown,
    TranslocoModule,
    toTemperatureTendencyPipe,
    SensorStatusComponent,
  ],
  providers: [provideTranslocoScope({ scope: 'pages/sensor-list', alias: 'sensor-list' })],
  templateUrl: './sensor-list.component.html',
  styleUrl: './sensor-list.component.less',
})
export class SensorListComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(TuiResponsiveDialogService);
  protected readonly additionalPageInformationService = inject(AdditionalPageInformationService);
  private readonly sensorService = inject(SensorService);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly refreshRequests = new Subject<void>();
  private lastRefreshAt = Date.now();
  protected readonly IconName = IconName;
  protected readonly sensorList = signal<SensorInformationResponse[] | null>(null);
  protected showRawBatteryReadings: boolean = false;
  protected showHiddenSensors: boolean = false;
  protected forceMerge: boolean = false;
  protected openDropDown: boolean = false;
  protected hiddenSensorsArray: string[] = [];

  ngOnInit() {
    this.breadcrumbService.clearBreadcrumbs();
    this.breadcrumbService.addBreadcrumb('siteLayout.sensors');
    this.hiddenSensorsArray = this.localStorageService.getHiddenSensors();
    this.showLastUpdated();
    this.route.data
      .pipe(
        map(({ sensors }) => sensors as SensorInformationResponse[]),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((sensors) => this.sensorList.set(sensors));

    this.refreshRequests
      .pipe(
        switchMap(() => this.sensorService.getAllSensors().pipe(catchError(() => EMPTY))),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.lastRefreshAt = Date.now();
        this.showLastUpdated();
        this.sensorList.set(result);
      });

    this.pageActive()
      .pipe(
        switchMap((active) =>
          active
            ? timer(Math.max(0, this.lastRefreshAt + AUTO_REFRESH_MS - Date.now()), AUTO_REFRESH_MS)
            : EMPTY,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.refreshData());
  }

  private pageActive(): Observable<boolean> {
    const view = this.document.defaultView!;
    return merge(
      fromEvent(this.document, 'visibilitychange'),
      fromEvent(view, 'online'),
      fromEvent(view, 'offline'),
    ).pipe(
      startWith(null),
      map(() => this.document.visibilityState === 'visible' && view.navigator.onLine),
      distinctUntilChanged(),
    );
  }

  openDeleteDialog(id: number): void {
    const data: TuiConfirmData = {
      content: translate('sensor-list.confirm-delete'),
      yes: translate('sensor-list.yes'),
      no: translate('sensor-list.no'),
    };

    this.dialog
      .open<boolean>(TUI_CONFIRM, {
        label: translate('sensor-list.delete'),
        size: 's',
        data,
      })
      .pipe(filter(Boolean))
      .subscribe(() => this.deleteDevice(id));
  }

  openMergeDialog(deviceId: string, deviceVirtualName: string) {
    this.dialog
      .open<string>(new PolymorpheusComponent(MergeSensorsModalComponent), {
        label: translate('sensor-list.merge-sensors'),
        closable: true,
        dismissible: true,
        size: 'm',
        data: new MergeSensors(deviceId, deviceVirtualName, this.sensorList()!, this.forceMerge),
      })
      .subscribe();
  }

  openRenameDialog(deviceId: string, deviceVirtualName: string) {
    this.dialog
      .open<NameUpdateRequest>(new PolymorpheusComponent(SensorRenameModalComponent), {
        label: translate('sensor-list.merge-sensors'),
        closable: true,
        dismissible: true,
        size: 'm',
        data: new NameUpdateRequest(deviceId, deviceVirtualName),
      })
      .subscribe({
        next: (result) => {
          this.sensorList.update((current) => {
            const sensorIndex = current!.findIndex((sensor) => sensor.deviceId === result.deviceId);
            const nextSensors = current!.slice();
            nextSensors[sensorIndex!] = {
              ...current![sensorIndex!],
              deviceVirtualName: result.virtualName,
            };
            return nextSensors;
          });
        },
      });
  }

  deleteDevice(id: number) {
    this.sensorService.deleteSensor(id).subscribe(() => {
      this.sensorList.update((sensors) => sensors?.filter((sensor) => sensor.id !== id) ?? null);
    });
  }

  private showLastUpdated() {
    this.additionalPageInformationService.setAdditionalInformation('siteLayout.last-updated', {
      time: this.getTimeAsString(),
    });
  }

  private getTimeAsString(): string {
    const now = new Date(Date.now());

    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}`;
  }

  refreshData() {
    this.refreshRequests.next();
  }

  toggleRawBattery() {
    this.showRawBatteryReadings = !this.showRawBatteryReadings;
    this.openDropDown = false;
  }

  toggleHiddenSensors() {
    this.showHiddenSensors = !this.showHiddenSensors;
    this.openDropDown = false;
  }

  toggleForceMerge() {
    this.forceMerge = !this.forceMerge;
  }

  hideSensor(sensorId: string) {
    this.localStorageService.addHiddenSensor(sensorId);
    this.hiddenSensorsArray = this.localStorageService.getHiddenSensors();
  }

  unHideSensor(sensorId: string) {
    this.localStorageService.removeHiddenSensor(sensorId);
    this.hiddenSensorsArray = this.localStorageService.getHiddenSensors();
  }
}
