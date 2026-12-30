import { SensorSettingsResponse } from './sensor-settings-response';
import { SensorStatusResponse } from './sensor-status-response';

export interface SensorInformationResponse {
  id: number;
  deviceId: string;
  deviceVirtualName: string | null;
  rawADCReading: number;
  batteryPercentage: number;
  isSignaling: boolean;
  lastReadingTime: Date;
  lastReadingValue: number;
  temperatureTendency: number;
  version: string;
  isMigrated: boolean;
  sensorStatus: SensorStatusResponse;
  sensorSetting: SensorSettingsResponse;
}
