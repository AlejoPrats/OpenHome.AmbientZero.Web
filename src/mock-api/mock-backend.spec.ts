import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { ApiMocks } from './api-mocks';
import { MockBackend, MockRequest } from './mock-backend';

class TestBackend extends MockBackend {}

describe('MockBackend', () => {
  let backend: MockBackend;
  let sensor: SensorInformationResponse;
  let otherSensor: SensorInformationResponse;

  const request = (
    method: string,
    path: string,
    { query = {}, body = null }: { query?: Record<string, string>; body?: unknown } = {},
  ): MockRequest => ({ method, path, query: new URLSearchParams(query), body });

  const send = (...args: Parameters<typeof request>) => backend.handle(request(...args));

  beforeEach(() => {
    backend = new TestBackend();
    [sensor, otherSensor] = backend.sensors;
  });

  describe('sensors', () => {
    it('should rename a sensor', () => {
      backend.sensors = [{ ...sensor, deviceVirtualName: 'Kitchen' }];

      send('PATCH', '/Sensor/UpdateSensorName', {
        body: { deviceId: sensor.deviceId, virtualName: 'Attic' },
      });

      expect(backend.sensors[0].deviceVirtualName).toBe('Attic');
    });

    it('should save the light schedule of a sensor', () => {
      backend.sensors = [
        {
          ...sensor,
          sensorSetting: {
            isLightEnabled: false,
            isScheduled: false,
            disableStartTime: '',
            disableEndTime: '',
          },
        },
      ];

      send('PATCH', '/Sensor/UpdateSensorSettings', {
        body: {
          deviceId: sensor.deviceId,
          isLightEnabled: true,
          isScheduled: true,
          disableStartTime: '22:00',
          disableEndTime: '07:00',
        },
      });

      expect(backend.sensors[0].sensorSetting).toEqual({
        isLightEnabled: true,
        isScheduled: true,
        disableStartTime: '22:00',
        disableEndTime: '07:00',
      });
    });

    it('should delete a sensor', () => {
      send('DELETE', '/Sensor/DeleteSensor', { query: { sensorId: String(sensor.id) } });

      expect(backend.sensors).toEqual([otherSensor]);
    });

    it('should merge a sensor into another', () => {
      send('POST', '/Sensor/MergeSesnor', {
        body: { originDeviceId: sensor.deviceId, destinyDeviceId: otherSensor.deviceId },
      });

      expect(backend.sensors).toEqual([otherSensor]);
    });
  });

  it('should answer the temperature chart for the requested day', () => {
    const response = send('GET', '/AmbientTemperature', {
      query: { dateTime: '2026-03-04T10:00:00' },
    });

    expect(response.body).toEqual(ApiMocks.chart('2026-03-04'));
  });

  describe('onboarding', () => {
    it.each`
      path                                   | flag
      ${'/Onboarding/FinishOnboardingSetup'} | ${'isSetupPending'}
      ${'/Onboarding/FinishOnboardingTour'}  | ${'isApplicationTourPending'}
    `('should clear $flag when $path is called', ({ path, flag }) => {
      backend.onboarding = ApiMocks.onboarding({
        isSetupPending: true,
        isApplicationTourPending: true,
      });

      send('PATCH', path);

      expect(send('GET', '/Onboarding/ValidateOnboarding').body).toMatchObject({ [flag]: false });
    });

    it.each`
      path                         | param         | value          | setting          | expected
      ${'/Onboarding/SetTimeZone'} | ${'timezone'} | ${'Etc/GMT-1'} | ${'timeZone'}    | ${'Etc/GMT-1'}
      ${'/Onboarding/SetUnit'}     | ${'unitId'}   | ${'1'}         | ${'displayUnit'} | ${1}
    `('should save $setting chosen during setup', ({ path, param, value, setting, expected }) => {
      backend.basicSettings = { timeZone: 'UTC', displayUnit: 0 };

      send('PATCH', path, { query: { [param]: value } });

      expect(backend.basicSettings).toMatchObject({ [setting]: expected });
    });
  });

  describe('login', () => {
    it('should return a token that expires in the future', () => {
      const { token } = send('POST', '/Auth/login').body as { token: string };
      const payload = JSON.parse(atob(token.split('.')[1])) as { exp: number };

      expect(payload.exp * 1000).toBeGreaterThan(Date.now());
    });

    it('should refuse the login when it is set to fail', () => {
      backend.loginSucceeds = false;

      expect(send('POST', '/Auth/login').status).toBe(403);
    });
  });

  describe('settings', () => {
    it('should save the basic settings', () => {
      backend.basicSettings = { timeZone: 'UTC', displayUnit: 0 };

      send('PUT', '/ApplicationSettings/SaveApplicationSettings', {
        body: { timeZone: 'Etc/GMT-1', displayUnit: 1 },
      });

      expect(send('GET', '/ApplicationSettings/GetApplicationSettings').body).toEqual({
        timeZone: 'Etc/GMT-1',
        displayUnit: 1,
      });
    });

    it('should save the general settings', () => {
      const generalSettings = {
        checkForUpdatesEnabled: false,
        automaticUpdatesEnabled: true,
        maxBatteryValue: 3000,
        minBatteryValue: 2000,
      };
      backend.advancedSettings = {
        ...backend.advancedSettings,
        generalSettings: {
          checkForUpdatesEnabled: true,
          automaticUpdatesEnabled: false,
          maxBatteryValue: 4000,
          minBatteryValue: 1000,
        },
      };

      send('PATCH', '/AdvancedApplicationSettings/UpdateGeneralSettings', {
        body: generalSettings,
      });

      expect(backend.advancedSettings.generalSettings).toEqual(generalSettings);
    });

    it('should save the network settings', () => {
      backend.advancedSettings = {
        ...backend.advancedSettings,
        accessPointSettings: {
          accessPointName: 'AmbientZero',
          accessPointPassword: '',
          accessPointSecurity: 0,
          accessPointChannel: 1,
        },
      };

      send('PATCH', '/AdvancedApplicationSettings/UpdateNetworkSettings', {
        body: { ssid: 'Home', password: 'secret-pass', channel: 6, country: 'ES', apSecurity: 1 },
      });

      expect(backend.advancedSettings.accessPointSettings).toEqual({
        accessPointName: 'Home',
        accessPointPassword: 'secret-pass',
        accessPointSecurity: 1,
        accessPointChannel: 6,
      });
    });
  });

  describe('versions', () => {
    it('should update a module to its remote version', () => {
      backend.versions = [
        {
          ...ApiMocks.versions()[0],
          id: 'module-1',
          localVersion: '1.2.0',
          remoteVersion: '1.3.0',
        },
      ];

      send('POST', '/Versioning/UpdateModule', {
        body: { moduleId: 'module-1', isForcedUpdate: false, hasFile: false },
      });

      expect(backend.versions[0].localVersion).toBe('1.3.0');
    });
  });

  describe('overrides', () => {
    it('should answer with the override instead of the normal response', () => {
      backend.override('GET', '/Sensor/GetSensorData', { status: 500 });

      expect(send('GET', '/Sensor/GetSensorData').status).toBe(500);
    });

    it('should answer once with the override and then normally when set to once', () => {
      backend.override('GET', '/Sensor/GetSensorData', { status: 401 }, { once: true });

      const statuses = [1, 2].map(() => send('GET', '/Sensor/GetSensorData').status);

      expect(statuses).toEqual([401, 200]);
    });

    it('should answer normally again once the override is removed', () => {
      backend.override('GET', '/Sensor/GetSensorData', { status: 500 });
      backend.removeOverride('GET', '/Sensor/GetSensorData');

      expect(send('GET', '/Sensor/GetSensorData').status).toBe(200);
    });
  });

  describe('backups', () => {
    it('should report a long task as finished right away by default', () => {
      send('GET', '/Backup/GenerateBackup');

      expect(send('GET', '/system/GetProgress').body).toMatchObject({ Percentage: 100 });
    });

    it('should advance the progress of a long task on every poll when set to', () => {
      backend = new TestBackend({ progressStep: 50 });
      send('GET', '/Backup/GenerateBackup');

      const percentages = [1, 2].map(
        () => (send('GET', '/system/GetProgress').body as { Percentage: number }).Percentage,
      );

      expect(percentages).toEqual([50, 100]);
    });
  });
});
