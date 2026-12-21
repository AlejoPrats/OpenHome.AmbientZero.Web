import { APPLICATION_ADVANCED_SETTINGS_FIXTURE } from 'app/core/components/onboarding/fixtures/application_advanced_settings_fixture';
import { APPLICATION_BASIC_SETTINGS_FIXTURE } from 'app/core/components/onboarding/fixtures/application_basic_settings_fixture';
import { SENSOR_INFORMATION_FIXTURE } from 'app/core/components/onboarding/fixtures/sensor-information-fixture';
import { TEMPERATURE_CHART_FIXTURE } from 'app/core/components/onboarding/fixtures/temperature-chart-fixture';
import { AdvancedSettingsResponse } from 'app/shared/interfaces/advanced-settings-response';
import { ApplicationBasicSettings } from 'app/shared/interfaces/application-basic-settings';
import { ChartResponse } from 'app/shared/interfaces/chart-response';
import { DeviceStatusResult } from 'app/shared/interfaces/device-status-result';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { ProgressResult } from 'app/shared/interfaces/progress-result';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';
import { TimeZone } from 'app/shared/interfaces/time-zone';
import { VersionResponse } from 'app/shared/interfaces/version-response';
import { WirelessNoiseScanResult } from 'app/shared/interfaces/wireless-noise-scan-result';

export const ProtectionLevel = { Open: 0, Settings: 1, All: 2 } as const;

export class ApiMocks {
  static readonly backupFileName = 'AmbientZero_Backup.sql';
  static readonly backupFileContent = '-- AmbientZero backup';
  static readonly freedMemory = 128;

  static onboarding(
    overrides: Partial<OnboardingValidationResult> = {},
  ): OnboardingValidationResult {
    return { isSetupPending: false, isApplicationTourPending: false, ...overrides };
  }

  static sensors(): SensorInformationResponse[] {
    return structuredClone(SENSOR_INFORMATION_FIXTURE);
  }

  static sensor(overrides: Partial<SensorInformationResponse> = {}): SensorInformationResponse {
    const [sensor] = ApiMocks.sensors();
    return { ...sensor, ...overrides };
  }

  static sensorList(): SensorInformationResponse[] {
    const [named, unnamed] = ApiMocks.sensors();
    return [named, { ...unnamed, deviceVirtualName: null }];
  }

  static chart(day: string): ChartResponse {
    const chart = structuredClone(TEMPERATURE_CHART_FIXTURE);
    const onDay = (date: Date) => new Date(`${day}T${date.toTimeString().slice(0, 8)}`);
    return {
      ...chart,
      measurements: chart.measurements.map((measurement) => ({
        ...measurement,
        temperatureReadings: measurement.temperatureReadings.map((reading) => ({
          ...reading,
          date: onDay(reading.date),
        })),
      })),
    };
  }

  static basicSettings(
    overrides: Partial<ApplicationBasicSettings> = {},
  ): ApplicationBasicSettings {
    return { ...APPLICATION_BASIC_SETTINGS_FIXTURE, ...overrides };
  }

  static timeZones(): TimeZone[] {
    return [
      { id: 'UTC', name: 'UTC' },
      { id: 'Etc/GMT-1', name: 'Etc/GMT-1' },
    ];
  }

  static advancedSettings(): AdvancedSettingsResponse {
    return structuredClone(APPLICATION_ADVANCED_SETTINGS_FIXTURE);
  }

  static versions(): VersionResponse[] {
    return [
      {
        id: 'module-1',
        name: 'API',
        localVersion: '1.2.0',
        remoteVersion: '1.3.0',
        lastUpdated: new Date('2026-10-15T10:00:00'),
      },
      {
        id: 'module-2',
        name: 'Web',
        localVersion: '1.0.0',
        remoteVersion: '1.0.0',
        lastUpdated: new Date('2026-10-15T10:00:00'),
      },
    ];
  }

  static networkScan(): WirelessNoiseScanResult {
    return {
      activeUplinkChannel: 6,
      currentAccessPointChannel: 6,
      recommendedChannel: 11,
      channels: [
        { channel: 1, rawNoise: -82 },
        { channel: 6, rawNoise: -74 },
        { channel: 11, rawNoise: -91 },
      ],
    };
  }

  static systemInformation(): DeviceStatusResult {
    return {
      memory: { available: '512 MB', free: '256 MB' },
      swap: { used: '0 MB' },
      cpu: { temperature: 45 },
    };
  }

  static progress(overrides: Partial<ProgressResult> = {}): ProgressResult {
    return {
      Percentage: 100,
      IsSuccess: true,
      Status: 'Completed',
      Message: [['Sensors', 'Exported']],
      ...overrides,
    };
  }

  static loginToken(): string {
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;
    const payload = btoa(JSON.stringify({ exp: expiresAt, userName: 'admin' }));
    return `header.${payload}.signature`;
  }
}
