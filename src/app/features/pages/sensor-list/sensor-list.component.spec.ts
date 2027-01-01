import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { BehaviorSubject, EMPTY, Observable, of, throwError } from 'rxjs';
import { Mock, vi } from 'vitest';
import { SensorListComponent } from './sensor-list.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { SensorService } from '../../../shared/services/sensor.service';
import { SensorInformationResponse } from '../../../shared/interfaces/sensor-information-response';
import { TemperatureTendency } from '../../../shared/enums/temperature-tendency.enum';
import { NameUpdateRequest } from '../../../shared/models/name-update-request';

const MINUTE = 60_000;

describe('SensorList', () => {
  let component: SensorListComponent;
  let fixture: ComponentFixture<SensorListComponent>;
  let getAllSensors: Mock<() => ReturnType<SensorService['getAllSensors']>>;
  let visibility: DocumentVisibilityState;
  let online: boolean;
  let sensor: SensorInformationResponse;
  let openDialog: Mock<() => Observable<unknown>>;
  let routeData: BehaviorSubject<{ sensors: SensorInformationResponse[] }>;
  let deleteSensor: Mock<(sensorId: number) => ReturnType<SensorService['deleteSensor']>>;

  const setVisibility = (state: DocumentVisibilityState) => {
    visibility = state;
    document.dispatchEvent(new Event('visibilitychange'));
  };

  const setOnline = (value: boolean) => {
    online = value;
    window.dispatchEvent(new Event(value ? 'online' : 'offline'));
  };

  const getPage = () => fixture.nativeElement as HTMLElement;

  const getSensorRows = () =>
    Array.from(getPage().querySelectorAll('table tbody tr')).filter((row) =>
      row.querySelector('button'),
    );

  const getSensorNames = () =>
    getSensorRows().map((row) => row.querySelector('td:nth-child(2)')!.textContent!.trim());

  const getAction = (label: string) =>
    Array.from(getPage().querySelectorAll<HTMLElement>('table a, table button')).find(
      (action) => action.textContent!.trim() === label,
    );

  const clickDelete = () => getAction('Delete Test Sensor 1')!.click();

  const showSensors = (sensors: SensorInformationResponse[]) => {
    routeData.next({ sensors });
    fixture.detectChanges();
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    localStorage.clear();
    visibility = 'visible';
    online = true;
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
    vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online);
    getAllSensors = vi.fn(() => of<SensorInformationResponse[]>([]));
    sensor = {
      id: 1,
      deviceId: 'test-device-1',
      deviceVirtualName: 'Test Sensor 1',
      rawADCReading: 1000,
      batteryPercentage: 100,
      isSignaling: false,
      lastReadingTime: new Date('2026-01-01T00:00:00Z'),
      lastReadingValue: 20,
      temperatureTendency: 2,
      version: '1.0.0',
      isMigrated: false,
      sensorSetting: {
        isLightEnabled: false,
        isScheduled: false,
        disableStartTime: '00:00',
        disableEndTime: '00:00',
      },
      sensorStatus: {
        battery: 0,
        isSignaling: false,
        isMigrated: false,
        network: 0,
        severity: 0,
      },
    };
    routeData = new BehaviorSubject({ sensors: [sensor] });
    openDialog = vi.fn(() => of(false));
    deleteSensor = vi.fn(() => of(undefined));

    await TestBed.configureTestingModule({
      imports: [
        SensorListComponent,
        getTranslationModuleMock({
          'sensor-list': {
            'rename-sensor': 'Rename {{name}}',
            'edit-sensor': 'Edit {{name}}',
            'hide-sensor': 'Hide {{name}}',
            'merge-sensor': 'Merge {{name}}',
            'delete-sensor': 'Delete {{name}}',
          },
        }),
      ],
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: {
            data: false,
            $implicit: { next: () => undefined, complete: () => undefined },
          },
        },
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { data: routeData } },
        { provide: TuiResponsiveDialogService, useValue: { open: openDialog } },
        { provide: SensorService, useValue: { getAllSensors, deleteSensor } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SensorListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('on initialize', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should show the sensors loaded again for the page', () => {
      showSensors([{ ...sensor, deviceVirtualName: 'Kitchen' }]);

      expect(getSensorNames()).toEqual(['Kitchen']);
    });

    it('should not reload sensors before the refresh interval', () => {
      vi.advanceTimersByTime(20 * MINUTE - 1);

      expect(getAllSensors).not.toHaveBeenCalled();
    });
  });

  describe('auto refresh', () => {
    it('should reload sensors every 20 minutes', () => {
      vi.advanceTimersByTime(40 * MINUTE);

      expect(getAllSensors).toHaveBeenCalledTimes(2);
    });

    it('should stop reloading sensors after leaving the page', () => {
      fixture.destroy();
      vi.advanceTimersByTime(40 * MINUTE);

      expect(getAllSensors).not.toHaveBeenCalled();
    });

    it('should keep reloading sensors after a failed reload', () => {
      getAllSensors.mockReturnValueOnce(throwError(() => new Error('Request failed')));

      vi.advanceTimersByTime(40 * MINUTE);

      expect(getAllSensors).toHaveBeenCalledTimes(2);
    });
  });

  describe('tendency', () => {
    it.each`
      trend           | temperatureTendency               | label
      ${'no data'}    | ${TemperatureTendency.NoData}     | ${'sensor-list.no-data'}
      ${'descending'} | ${TemperatureTendency.Descending} | ${'sensor-list.descending'}
      ${'rising'}     | ${TemperatureTendency.Rising}     | ${'sensor-list.rising'}
      ${'stable'}     | ${TemperatureTendency.Stable}     | ${'sensor-list.stable'}
    `('should label a sensor whose trend is $trend', ({ temperatureTendency, label }) => {
      showSensors([{ ...sensor, temperatureTendency }]);

      expect(getPage().querySelector('table tbody .tendency')!.textContent!.trim()).toBe(label);
    });
  });

  describe('table', () => {
    it('should show the empty message instead of sensor rows when there are no sensors', () => {
      showSensors([]);

      expect(getPage().querySelector('table tbody')!.textContent).toContain(
        'sensor-list.no-sensor-message',
      );
      expect(getSensorRows()).toEqual([]);
    });
  });

  describe('row actions', () => {
    it.each`
      label
      ${'Rename Test Sensor 1'}
      ${'Edit Test Sensor 1'}
      ${'Hide Test Sensor 1'}
      ${'Delete Test Sensor 1'}
    `('should offer "$label" as a keyboard reachable action', ({ label }) => {
      expect(getAction(label)!.matches('a[href], button:enabled')).toBe(true);
    });

    it('should offer merging a migrated sensor', () => {
      showSensors([{ ...sensor, isMigrated: true }]);

      expect(getAction('Merge Test Sensor 1')).toBeDefined();
    });

    it('should open the sensor detail from the edit action', () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

      getAction('Edit Test Sensor 1')!.click();

      expect(String(navigate.mock.calls[0][0])).toBe('/sensorDetail/1');
    });

    it('should remove the sensor from the list when hidden', () => {
      getAction('Hide Test Sensor 1')!.click();
      fixture.detectChanges();

      expect(getSensorNames()).toEqual([]);
    });
  });

  describe('when the tab is hidden', () => {
    it('should not reload sensors', () => {
      setVisibility('hidden');
      vi.advanceTimersByTime(60 * MINUTE);

      expect(getAllSensors).not.toHaveBeenCalled();
    });

    it('should reload sensors right away when shown after a missed refresh', () => {
      setVisibility('hidden');
      vi.advanceTimersByTime(25 * MINUTE);

      setVisibility('visible');
      vi.advanceTimersByTime(0);

      expect(getAllSensors).toHaveBeenCalledTimes(1);
    });

    it('should wait for the next refresh when shown before one is due', () => {
      setVisibility('hidden');
      vi.advanceTimersByTime(5 * MINUTE);

      setVisibility('visible');
      vi.advanceTimersByTime(15 * MINUTE - 1);

      expect(getAllSensors).not.toHaveBeenCalled();
    });
  });

  describe('when the device is offline', () => {
    it('should not reload sensors', () => {
      setOnline(false);
      vi.advanceTimersByTime(60 * MINUTE);

      expect(getAllSensors).not.toHaveBeenCalled();
    });

    it('should reload sensors right away when back online after a missed refresh', () => {
      setOnline(false);
      vi.advanceTimersByTime(25 * MINUTE);

      setOnline(true);
      vi.advanceTimersByTime(0);

      expect(getAllSensors).toHaveBeenCalledTimes(1);
    });
  });

  describe('when renaming a sensor', () => {
    beforeEach(() => {
      showSensors([
        sensor,
        { ...sensor, id: 2, deviceId: 'test-device-2', deviceVirtualName: 'Test Sensor 2' },
      ]);
    });

    it('should show the new name only on the renamed sensor', () => {
      openDialog.mockReturnValue(of(new NameUpdateRequest('test-device-2', 'Garage')));

      getAction('Rename Test Sensor 2')!.click();
      fixture.detectChanges();

      expect(getSensorNames()).toEqual(['Test Sensor 1', 'Garage']);
    });

    it('should keep the names when cancelled', () => {
      openDialog.mockReturnValue(EMPTY);

      getAction('Rename Test Sensor 2')!.click();
      fixture.detectChanges();

      expect(getSensorNames()).toEqual(['Test Sensor 1', 'Test Sensor 2']);
    });
  });

  describe('when deleting a sensor', () => {
    it('should ask for confirmation', () => {
      clickDelete();

      expect(openDialog).toHaveBeenCalledTimes(1);
    });

    it('should delete the sensor when confirmed', () => {
      openDialog.mockReturnValue(of(true));

      clickDelete();

      expect(deleteSensor).toHaveBeenCalledWith(sensor.id);
    });

    it('should remove the sensor from the list when confirmed', () => {
      openDialog.mockReturnValue(of(true));

      clickDelete();
      fixture.detectChanges();

      expect(getSensorNames()).not.toContain(sensor.deviceVirtualName);
    });

    it('should keep the sensor when declined', () => {
      clickDelete();

      expect(deleteSensor).not.toHaveBeenCalled();
    });
  });
});
