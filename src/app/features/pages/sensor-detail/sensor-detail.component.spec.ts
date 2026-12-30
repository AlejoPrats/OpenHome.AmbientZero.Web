import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideTaiga, TuiNotificationService, TuiRoot } from '@taiga-ui/core';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { Observable, of } from 'rxjs';
import { Mock, vi } from 'vitest';

import { SensorService } from 'app/shared/services/sensor.service';
import { SensorDetailComponent } from './sensor-detail.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';

@Component({
  imports: [TuiRoot, SensorDetailComponent],
  template: '<tui-root><app-sensor-detail /></tui-root>',
})
class HostComponent {}

describe('SensorDetailComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let sensor: SensorInformationResponse;
  let openDialog: Mock<() => Observable<unknown>>;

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
    openDialog = vi.fn(() => of(new NameUpdateRequest('test-device', 'Garage')));

    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [
        provideTaiga(),
        { provide: ActivatedRoute, useValue: { data: of({ sensorInformation: sensor }) } },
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

  describe('when renaming', () => {
    beforeEach(() => {
      fixture.nativeElement.querySelector('.sensor-name button').click();
      fixture.detectChanges();
    });

    it('should ask for the new name of the sensor on the page', () => {
      expect(openDialog).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ data: expect.objectContaining({ deviceId: 'test-device' }) }),
      );
    });

    it('should show the saved name as the title', () => {
      expect(fixture.nativeElement.querySelector('h1').textContent.trim()).toBe('Garage');
    });
  });
});
