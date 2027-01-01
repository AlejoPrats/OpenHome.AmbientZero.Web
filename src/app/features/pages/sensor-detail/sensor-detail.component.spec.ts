import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideTaiga, TuiNotificationService, TuiRoot } from '@taiga-ui/core';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Mock, vi } from 'vitest';

import { SensorService } from 'app/shared/services/sensor.service';
import { SensorDetailComponent } from './sensor-detail.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';
import { SensorRenameModalComponent } from 'app/shared/components/sensor-rename-modal/sensor-rename-modal.component';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { BatteryStatus } from 'app/shared/enums/battery-status.enum';
import { NetworkStatus } from 'app/shared/enums/network-status.enum';

@Component({
  imports: [TuiRoot, SensorDetailComponent],
  template: '<tui-root><app-sensor-detail /></tui-root>',
})
class HostComponent {}

describe('SensorDetailComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let sensor: SensorInformationResponse;
  let routeData: BehaviorSubject<{ sensorInformation: SensorInformationResponse }>;
  let openDialog: Mock<() => Observable<unknown>>;

  const cardRow = (label: string) =>
    Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.table-row-form')).find(
      (row) => row.querySelector('.cell-title')?.textContent!.trim() === label,
    )!;

  beforeEach(async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    sensor = {
      id: 1,
      deviceId: 'test-device',
      deviceVirtualName: 'Test Sensor',
      rawADCReading: 1000,
      batteryPercentage: 100,
      isSignaling: false,
      lastReadingTime: new Date('2026-01-01T00:00:00.000Z'),
      lastReadingValue: 20,
      temperatureTendency: 3,
      version: '1.0.0',
      isMigrated: false,
      sensorSetting: {
        isLightEnabled: true,
        isScheduled: false,
        disableStartTime: '00:00:00',
        disableEndTime: '00:00:00',
      },
      sensorStatus: {
        battery: 0,
        isSignaling: false,
        isMigrated: false,
        network: 0,
        severity: 0,
      },
    };
    routeData = new BehaviorSubject({ sensorInformation: sensor });
    openDialog = vi.fn(() => of(new NameUpdateRequest('test-device', 'Garage')));

    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [
        provideTaiga(),
        { provide: ActivatedRoute, useValue: { data: routeData } },
        { provide: SensorService, useValue: {} },
        { provide: TuiResponsiveDialogService, useValue: { open: openDialog } },
        { provide: TuiNotificationService, useValue: { open: vi.fn(() => of(undefined)) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(fixture.nativeElement.querySelector('app-sensor-detail')).not.toBeNull();
  });

  it.each`
    state               | status                              | label                      | icon
    ${'low on battery'} | ${{ battery: BatteryStatus.Low }}   | ${'sensor.battery-info'}   | ${'.battery-low'}
    ${'not reporting'}  | ${{ network: NetworkStatus.Stale }} | ${'sensor.network-status'} | ${'.network-stale'}
    ${'signaling'}      | ${{ isSignaling: true }}            | ${'sensor.signaling'}      | ${'.signaling'}
    ${'imported'}       | ${{ isMigrated: true }}             | ${'sensor.imported'}       | ${'.enabled'}
  `('should show in the status card that the sensor is $state', ({ status, label, icon }) => {
    expect(cardRow(label).querySelector(icon)).toBeNull();

    routeData.next({
      sensorInformation: { ...sensor, sensorStatus: { ...sensor.sensorStatus, ...status } },
    });
    fixture.detectChanges();

    expect(cardRow(label).querySelector(icon)).not.toBeNull();
  });

  describe('when renaming', () => {
    beforeEach(() => {
      fixture.nativeElement.querySelector('.sensor-name button').click();
      fixture.detectChanges();
    });

    it('should open the rename dialog for the sensor on the page', () => {
      expect(openDialog).toHaveBeenCalledWith(
        expect.objectContaining({ component: SensorRenameModalComponent }),
        expect.objectContaining({ data: expect.objectContaining({ deviceId: 'test-device' }) }),
      );
    });

    it('should show the saved name as the title', () => {
      expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Garage');
    });
  });
});
