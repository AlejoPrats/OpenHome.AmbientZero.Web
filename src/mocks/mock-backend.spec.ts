import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { ApiMocks } from './api-data';
import { MockBackend, MockRequest } from './mock-backend';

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
    backend = new MockBackend();
    [sensor, otherSensor] = backend.sensors;
  });

  it('should be created', () => {
    expect(backend).toBeTruthy();
  });

  it('should answer an unknown endpoint with not found', () => {
    expect(send('GET', '/Unknown/Endpoint').status).toBe(404);
  });

  describe('sensors', () => {
    it('should list the sensors', () => {
      expect(send('GET', '/Sensor/GetSensorData').body).toEqual(backend.sensors);
    });

    it('should find a sensor by id', () => {
      expect(
        send('GET', '/Sensor/GetSensorById', { query: { sensorId: String(otherSensor.id) } }).body,
      ).toEqual(otherSensor);
    });

    it('should rename a sensor', () => {
      send('PATCH', '/Sensor/UpdateSensorName', {
        body: { deviceId: sensor.deviceId, virtualName: 'Attic' },
      });

      expect(backend.sensors[0].deviceVirtualName).toBe('Attic');
    });

    it('should save the light schedule of a sensor', () => {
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

    it('should report the protection level', () => {
      backend.protectionLevel = 2;

      expect(send('GET', '/Auth/GetProtectionMode').body).toBe(2);
    });
  });

  describe('settings', () => {
    it('should save the basic settings', () => {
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

      send('PATCH', '/AdvancedApplicationSettings/UpdateGeneralSettings', {
        body: generalSettings,
      });

      expect(backend.advancedSettings.generalSettings).toEqual(generalSettings);
    });

    it('should save the network settings', () => {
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

  describe('system', () => {
    it('should recommend one of the scanned channels', () => {
      const scan = send('GET', '/System/ScanNetworkNoise').body as ReturnType<
        typeof ApiMocks.networkScan
      >;

      expect(scan.channels.map(({ channel }) => channel)).toContain(scan.recommendedChannel);
    });

    it('should report the memory freed by a cleanup', () => {
      expect(send('GET', '/System/RamCleanup', { query: { freeRamMode: '1' } }).body).toBe(
        ApiMocks.freedMemory,
      );
    });

    it('should answer the system information', () => {
      expect(send('GET', '/System/GetSystemInformation').body).toEqual(
        ApiMocks.systemInformation(),
      );
    });
  });

  describe('versions', () => {
    it('should update a module to its remote version', () => {
      send('POST', '/Versioning/UpdateModule', {
        body: { moduleId: 'module-1', isForcedUpdate: false, hasFile: false },
      });

      const versions = send('GET', '/Versioning/GetVersions').body as ReturnType<
        typeof ApiMocks.versions
      >;

      expect(versions[0].localVersion).toBe(versions[0].remoteVersion);
    });
  });

  describe('backups', () => {
    it('should download the backup as a named file', () => {
      expect(send('GET', '/Backup/DownloadBackup')).toEqual({
        status: 200,
        body: ApiMocks.backupFileContent,
        headers: { 'Content-Disposition': `attachment; filename=${ApiMocks.backupFileName}` },
      });
    });

    it('should report a long task as finished right away by default', () => {
      send('GET', '/Backup/GenerateBackup');

      expect(send('GET', '/system/GetProgress').body).toMatchObject({ Percentage: 100 });
    });

    it('should advance the progress of a long task on every poll when set to', () => {
      backend = new MockBackend({ progressStep: 50 });
      send('GET', '/Backup/GenerateBackup');

      const percentages = [1, 2].map(
        () => (send('GET', '/system/GetProgress').body as { Percentage: number }).Percentage,
      );

      expect(percentages).toEqual([50, 100]);
    });
  });
});
