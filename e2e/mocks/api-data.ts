import {
  AdvancedSettingsResponse,
  ApplicationBasicSettings,
  ChartResponse,
  DeviceStatusResult,
  OnboardingValidationResult,
  ProgressResult,
  SensorInformationResponse,
  TimeZone,
  VersionResponse,
} from './api-types';

export const ProtectionLevel = { Open: 0, Settings: 1, All: 2 } as const;

export class ApiMocks {
  static onboarding(
    overrides: Partial<OnboardingValidationResult> = {},
  ): OnboardingValidationResult {
    return { isSetupPending: false, isApplicationTourPending: false, ...overrides };
  }

  static sensor(overrides: Partial<SensorInformationResponse> = {}): SensorInformationResponse {
    return {
      id: 1,
      deviceId: '00000000-0000-0000-0000-000000000001',
      deviceVirtualName: 'Test Sensor 1',
      rawADCReading: 40500,
      batteryPercentage: 97,
      isSignaling: false,
      lastReadingTime: new Date('2026-10-25T12:00:00'),
      lastReadingValue: 21.5,
      temperatureTendency: 'Rising',
      isMigrated: false,
      version: '1.4.0',
      sensorSetting: {
        isLightEnabled: true,
        color: null,
        isScheduled: false,
        disableStartTime: '',
        disableEndTime: '',
      },
      ...overrides,
    };
  }

  static chart(day: string): ChartResponse {
    const readings = Array.from({ length: 6 }, (_, index) => ({
      id: index + 1,
      date: new Date(`${day}T${String(index * 4).padStart(2, '0')}:00:00`),
      temperature: 20 + index,
    }));
    return {
      minTemperature: 20,
      maxTemperature: 25,
      measurements: [
        {
          deviceId: '00000000-0000-0000-0000-000000000001',
          sensorVirtualName: 'Test Sensor 1',
          color: null,
          temperatureReadings: readings,
        },
      ],
    };
  }

  static basicSettings(
    overrides: Partial<ApplicationBasicSettings> = {},
  ): ApplicationBasicSettings {
    return { timeZone: 'Etc/GMT-1', displayUnit: 1, ...overrides };
  }

  static timeZones(): TimeZone[] {
    return [
      { id: 'UTC', name: 'UTC' },
      { id: 'Etc/GMT-1', name: 'Etc/GMT-1' },
    ];
  }

  static advancedSettings(): AdvancedSettingsResponse {
    return {
      generalSettings: {
        checkForUpdatesEnabled: true,
        automaticUpdatesEnabled: false,
        maxBatteryValue: 40960,
        minBatteryValue: 18624,
        lastBackupDate: '10/31/2026 10:00:00 AM',
      },
      accessPointSettings: {
        accessPointName: 'test-access-point',
        accessPointSecurity: 0,
      },
      applicationSecurity: {
        applicationSecurity: ProtectionLevel.Settings,
        sshPassword: 'test-ssh-password',
      },
    };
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

  static readonly backupFileName = 'AmbientZero_Backup.sql';

  static backupFile(): string {
    return '-- AmbientZero backup';
  }

  static loginToken(): string {
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60;
    const payload = btoa(JSON.stringify({ exp: expiresAt, userName: 'admin' }));
    return `header.${payload}.signature`;
  }
}
