export interface OnboardingValidationResult {
  isApplicationTourPending: boolean;
  isSetupPending: boolean;
}

export interface SensorSettingsResponse {
  isLightEnabled: boolean;
  color: string | null;
  isScheduled: boolean;
  disableStartTime: string;
  disableEndTime: string;
}

export interface SensorInformationResponse {
  id: number;
  deviceId: string;
  deviceVirtualName: string | null;
  rawADCReading: number;
  batteryPercentage: number;
  isSignaling: boolean;
  lastReadingTime: Date;
  lastReadingValue: number;
  temperatureTendency: string;
  isMigrated: boolean | null;
  version: string;
  sensorSetting: SensorSettingsResponse;
}

export interface TemperatureReadings {
  id: number;
  date: Date;
  temperature: number;
}

export interface SensorDailyTemperatureResponse {
  deviceId: string;
  sensorVirtualName: string;
  color: string | null;
  temperatureReadings: TemperatureReadings[];
}

export interface ChartResponse {
  maxTemperature: number;
  minTemperature: number;
  measurements: SensorDailyTemperatureResponse[];
}

export interface ApplicationBasicSettings {
  timeZone: string;
  displayUnit: number;
}

export interface TimeZone {
  id: string;
  name: string;
}

export interface GeneralSettingsResponse {
  checkForUpdatesEnabled: boolean;
  automaticUpdatesEnabled: boolean;
  maxBatteryValue: number;
  minBatteryValue: number;
  lastBackupDate: string | null;
}

export interface AccessPointSettingsResponse {
  accessPointName: string;
  accessPointSecurity: number;
}

export interface ApplicationSecurityResponse {
  applicationSecurity: number;
  sshPassword: string;
}

export interface AdvancedSettingsResponse {
  generalSettings: GeneralSettingsResponse;
  accessPointSettings: AccessPointSettingsResponse;
  applicationSecurity: ApplicationSecurityResponse;
}

export interface VersionResponse {
  id: string;
  name: string;
  localVersion: string;
  remoteVersion: string;
  lastUpdated: Date;
}

export interface DeviceStatusResult {
  memory: { available: string; free: string };
  swap: { used: string };
  cpu: { temperature: number };
}

export interface ProgressResult {
  Percentage: number;
  IsSuccess: boolean;
  Status: string;
  Message: string[][];
}
