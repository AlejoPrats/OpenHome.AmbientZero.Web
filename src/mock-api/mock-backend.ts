import { AdvancedSettingsResponse } from 'app/shared/interfaces/advanced-settings-response';
import { ApplicationBasicSettings } from 'app/shared/interfaces/application-basic-settings';
import { GeneralSettingsResponse } from 'app/shared/interfaces/general-settings-response';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';
import { VersionResponse } from 'app/shared/interfaces/version-response';
import { BasicApplicationSettingsRequest } from 'app/shared/models/basic-application-settings-request';
import { MergeSensorsRequest } from 'app/shared/models/merge-sensors-request';
import { ModuleUpdateRequest } from 'app/shared/models/module-update-request';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { NetworkUpdateRequest } from 'app/shared/models/network-update-request';
import { SensorUpdateRequest } from 'app/shared/models/sensor-update-request';

import { ApiMocks, ProtectionLevel } from './api-mocks';

export interface MockRequest {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
}

export interface MockResponse {
  status: number;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface MockOverride {
  response: MockResponse;
  once?: boolean;
}

export interface MockBackendOptions {
  progressStep?: number;
}

const COMPLETE = 100;

export abstract class MockBackend {
  protectionLevel: number = ProtectionLevel.Open;
  onboarding: OnboardingValidationResult = ApiMocks.onboarding();
  sensors: SensorInformationResponse[] = ApiMocks.sensorList();
  basicSettings: ApplicationBasicSettings = ApiMocks.basicSettings();
  advancedSettings: AdvancedSettingsResponse = ApiMocks.advancedSettings();
  versions: VersionResponse[] = ApiMocks.versions();
  loginSucceeds = true;
  overrides: Record<string, MockOverride> = {};

  private readonly progressStep: number;
  private progress = COMPLETE;

  constructor({ progressStep = COMPLETE }: MockBackendOptions = {}) {
    this.progressStep = progressStep;
  }

  override(
    method: string,
    path: string,
    response: MockResponse,
    options: { once?: boolean } = {},
  ): void {
    this.overrides[`${method} ${path}`] = { response, once: options.once };
  }

  removeOverride(method: string, path: string): void {
    delete this.overrides[`${method} ${path}`];
  }

  handle(request: MockRequest): MockResponse {
    const key = `${request.method} ${request.path}`;
    const override = this.overrides[key];
    if (!override) {
      return this.answer(request);
    }
    if (override.once) {
      delete this.overrides[key];
    }
    return override.response;
  }

  private answer({ method, path, query, body }: MockRequest): MockResponse {
    switch (`${method} ${path}`) {
      case 'GET /Onboarding/ValidateOnboarding':
        return ok(this.onboarding);
      case 'PATCH /Onboarding/FinishOnboardingSetup':
        this.onboarding = { ...this.onboarding, isSetupPending: false };
        return ok();
      case 'PATCH /Onboarding/FinishOnboardingTour':
        this.onboarding = { ...this.onboarding, isApplicationTourPending: false };
        return ok();
      case 'PATCH /Onboarding/SetTimeZone':
        this.basicSettings = { ...this.basicSettings, timeZone: query.get('timezone') ?? '' };
        return ok();
      case 'PATCH /Onboarding/SetUnit':
        this.basicSettings = { ...this.basicSettings, displayUnit: Number(query.get('unitId')) };
        return ok();

      case 'GET /Auth/GetProtectionMode':
        return ok(this.protectionLevel);
      case 'POST /Auth/login':
        return this.loginSucceeds ? ok({ token: ApiMocks.loginToken() }) : { status: 403 };

      case 'GET /Sensor/GetSensorData':
        return ok(this.sensors);
      case 'GET /Sensor/GetSensorById':
        return ok(this.sensors.find((sensor) => sensor.id === Number(query.get('sensorId'))));
      case 'PATCH /Sensor/UpdateSensorName':
        return this.renameSensor(body as NameUpdateRequest);
      case 'PATCH /Sensor/UpdateSensorSettings':
        return this.updateSensorSettings(body as SensorUpdateRequest);
      case 'DELETE /Sensor/DeleteSensor':
        this.sensors = this.sensors.filter((sensor) => sensor.id !== Number(query.get('sensorId')));
        return ok();
      case 'POST /Sensor/MergeSesnor':
        return this.mergeSensors(body as MergeSensorsRequest);

      case 'GET /AmbientTemperature':
        return ok(ApiMocks.chart(chartDay(query.get('dateTime'))));

      case 'GET /ApplicationSettings/GetApplicationSettings':
        return ok(this.basicSettings);
      case 'PUT /ApplicationSettings/SaveApplicationSettings':
        this.basicSettings = { ...this.basicSettings, ...definedValues(body) };
        return ok();

      case 'GET /AdvancedApplicationSettings/GetAdvancedSettings':
        return ok(this.advancedSettings);
      case 'PATCH /AdvancedApplicationSettings/UpdateGeneralSettings':
        this.advancedSettings = {
          ...this.advancedSettings,
          generalSettings: body as GeneralSettingsResponse,
        };
        return ok();
      case 'PATCH /AdvancedApplicationSettings/UpdateNetworkSettings':
        return this.updateNetworkSettings(body as NetworkUpdateRequest);

      case 'GET /System/GetTimeZones':
        return ok(ApiMocks.timeZones());
      case 'GET /System/GetSystemInformation':
        return ok(ApiMocks.systemInformation());
      case 'GET /System/ScanNetworkNoise':
        return ok(ApiMocks.networkScan());
      case 'GET /System/RamCleanup':
        return ok(query.get('freeRamMode') === '1' ? ApiMocks.freedMemory : undefined);
      case 'GET /system/GetProgress':
        return ok(this.nextProgress());

      case 'GET /Versioning/GetVersions':
      case 'GET /Versioning/UpdateVersion':
        return ok(this.versions);
      case 'POST /Versioning/UpdateModule':
        return this.updateModule(body as ModuleUpdateRequest);
      case 'POST /Versioning/UploadModuleFile':
        return ok();

      case 'GET /Backup/GenerateBackup':
      case 'GET /Backup/ImportBackup':
        this.progress = 0;
        return ok();
      case 'POST /Backup/UploadBackupFile':
        return ok();
      case 'GET /Backup/DownloadBackup':
        return {
          status: 200,
          body: ApiMocks.backupFileContent,
          headers: { 'Content-Disposition': `attachment; filename=${ApiMocks.backupFileName}` },
        };
    }

    return method === 'GET' ? { status: 404 } : ok();
  }

  private renameSensor({ deviceId, virtualName }: NameUpdateRequest): MockResponse {
    this.sensors = this.sensors.map((sensor) =>
      sensor.deviceId === deviceId ? { ...sensor, deviceVirtualName: virtualName } : sensor,
    );
    return ok();
  }

  private updateSensorSettings({ deviceId, ...settings }: SensorUpdateRequest): MockResponse {
    this.sensors = this.sensors.map((sensor) =>
      sensor.deviceId === deviceId
        ? {
            ...sensor,
            sensorSetting: {
              isLightEnabled: settings.isLightEnabled,
              isScheduled: settings.isScheduled,
              disableStartTime: settings.disableStartTime ?? sensor.sensorSetting.disableStartTime,
              disableEndTime: settings.disableEndTime ?? sensor.sensorSetting.disableEndTime,
            },
          }
        : sensor,
    );
    return ok();
  }

  private mergeSensors({ originDeviceId }: MergeSensorsRequest): MockResponse {
    this.sensors = this.sensors.filter((sensor) => sensor.deviceId !== originDeviceId);
    return ok();
  }

  private updateNetworkSettings(request: NetworkUpdateRequest): MockResponse {
    this.advancedSettings = {
      ...this.advancedSettings,
      accessPointSettings: {
        accessPointName: request.ssid,
        accessPointPassword: request.password,
        accessPointSecurity: request.apSecurity,
        accessPointChannel:
          request.channel ?? this.advancedSettings.accessPointSettings.accessPointChannel,
      },
    };
    return ok();
  }

  private updateModule({ moduleId }: ModuleUpdateRequest): MockResponse {
    this.versions = this.versions.map((version) =>
      version.id === moduleId
        ? { ...version, localVersion: version.remoteVersion, lastUpdated: new Date() }
        : version,
    );
    return ok();
  }

  private nextProgress() {
    this.progress = Math.min(this.progress + this.progressStep, COMPLETE);
    return ApiMocks.progress({
      Percentage: this.progress,
      Status: this.progress < COMPLETE ? 'Running' : 'Completed',
    });
  }
}

function ok(body?: unknown): MockResponse {
  return { status: 200, body };
}

function definedValues(body: unknown): Partial<BasicApplicationSettingsRequest> {
  return Object.fromEntries(
    Object.entries(body as BasicApplicationSettingsRequest).filter(
      ([, value]) => value !== undefined,
    ),
  );
}

function chartDay(dateTime: string | null): string {
  const date = dateTime ? new Date(dateTime) : new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
