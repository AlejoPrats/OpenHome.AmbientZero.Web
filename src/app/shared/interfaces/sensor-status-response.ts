export interface SensorStatusResponse {
  battery: number;
  network: number;
  isSignaling: boolean;
  isMigrated: boolean;
  severity: number;
}
