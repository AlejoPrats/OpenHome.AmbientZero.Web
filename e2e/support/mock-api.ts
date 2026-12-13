import { Page, Request, Route } from '@playwright/test';
import { AdvancedSettingsResponse } from 'app/shared/interfaces/advanced-settings-response';
import { ApplicationBasicSettings } from 'app/shared/interfaces/application-basic-settings';
import { OnboardingValidationResult } from 'app/shared/interfaces/onboarding-validation-result';
import { SensorInformationResponse } from 'app/shared/interfaces/sensor-information-response';

import { ApiMocks, ProtectionLevel } from '../mocks/api-data';

type MockResponse = { json: unknown } | { status: number };

type Handler = (route: Route, request: Request) => Promise<void>;

export interface ApiCall {
  method: string;
  path: string;
  query: URLSearchParams;
  body: string | null;
}

export class MockApi {
  readonly calls: ApiCall[] = [];
  protectionLevel: number = ProtectionLevel.Open;
  onboarding: OnboardingValidationResult = ApiMocks.onboarding();
  sensors: SensorInformationResponse[] = ApiMocks.sensorList();
  basicSettings: ApplicationBasicSettings = ApiMocks.basicSettings();
  advancedSettings: AdvancedSettingsResponse = ApiMocks.advancedSettings();
  loginSucceeds = true;

  private readonly overrides = new Map<string, Handler>();

  constructor(private readonly page: Page) {}

  async install(): Promise<void> {
    await this.page.route('**/api/**', (route, request) => this.handle(route, request));
  }

  override(method: string, path: string, handler: Handler): void {
    this.overrides.set(`${method} ${path}`, handler);
  }

  removeOverride(method: string, path: string): void {
    this.overrides.delete(`${method} ${path}`);
  }

  callsTo(method: string, path: string): ApiCall[] {
    return this.calls.filter((call) => call.method === method && call.path === path);
  }

  lastBodyOf(method: string, path: string): unknown {
    const body = this.callsTo(method, path).at(-1)?.body;
    if (!body) {
      throw new Error(`No ${method} ${path} request with a body was made`);
    }
    return JSON.parse(body);
  }

  private async handle(route: Route, request: Request): Promise<void> {
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/api/, '');
    const method = request.method();
    this.calls.push({ method, path, query: url.searchParams, body: request.postData() });

    const override = this.overrides.get(`${method} ${path}`);
    if (override) {
      return override(route, request);
    }

    if (method === 'GET' && path === '/Backup/DownloadBackup') {
      return route.fulfill({
        body: ApiMocks.backupFileContent,
        headers: { 'Content-Disposition': `attachment; filename=${ApiMocks.backupFileName}` },
      });
    }

    const response = this.defaultResponse(method, path, url.searchParams);
    if ('status' in response) {
      return route.fulfill({ status: response.status, body: '' });
    }
    return route.fulfill({ json: response.json });
  }

  private defaultResponse(method: string, path: string, query: URLSearchParams): MockResponse {
    if (method === 'GET') {
      switch (path) {
        case '/Onboarding/ValidateOnboarding':
          return { json: this.onboarding };
        case '/Auth/GetProtectionMode':
          return { json: this.protectionLevel };
        case '/Sensor/GetSensorData':
          return { json: this.sensors };
        case '/Sensor/GetSensorById':
          return {
            json: this.sensors.find((sensor) => sensor.id === Number(query.get('sensorId'))),
          };
        case '/AmbientTemperature':
          return { json: ApiMocks.chart(this.chartDay(query.get('dateTime'))) };
        case '/ApplicationSettings/GetApplicationSettings':
          return { json: this.basicSettings };
        case '/System/GetTimeZones':
          return { json: ApiMocks.timeZones() };
        case '/System/GetSystemInformation':
          return { json: ApiMocks.systemInformation() };
        case '/AdvancedApplicationSettings/GetAdvancedSettings':
          return { json: this.advancedSettings };
        case '/Backup/GenerateBackup':
          return { status: 200 };
        case '/system/GetProgress':
          return { json: ApiMocks.progress() };
        case '/Versioning/GetVersions':
        case '/Versioning/UpdateVersion':
          return { json: ApiMocks.versions() };
      }
      return { status: 404 };
    }

    if (method === 'PATCH' && path === '/Onboarding/FinishOnboardingSetup') {
      this.onboarding = { ...this.onboarding, isSetupPending: false };
    }

    if (method === 'PATCH' && path === '/Onboarding/FinishOnboardingTour') {
      this.onboarding = { ...this.onboarding, isApplicationTourPending: false };
    }

    if (method === 'POST' && path === '/Auth/login') {
      return this.loginSucceeds ? { json: { token: ApiMocks.loginToken() } } : { status: 403 };
    }

    return { status: 200 };
  }

  private chartDay(dateTime: string | null): string {
    const date = dateTime ? new Date(dateTime) : new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }
}
