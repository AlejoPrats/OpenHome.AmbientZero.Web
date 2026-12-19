import { DOCUMENT, inject, Injectable } from '@angular/core';

import { STORAGE_KEYS } from 'app/core/constants/storage-keys.constants';
import { ApiMocks } from 'mock-api/api-mocks';
import { MockBackend, MockOverride, MockRequest, MockResponse } from 'mock-api/mock-backend';

export const DEMO_STORAGE_KEY = 'demo_backend';
const PERMISSION_CACHE_KEY = 'permission_mode';
const ONBOARDING_APP_KEYS = [
  STORAGE_KEYS.ONBOARDING_SETUP_PENDING,
  STORAGE_KEYS.ONBOARDING_TOUR_PENDING,
  STORAGE_KEYS.ONBOARDING_STEP,
  STORAGE_KEYS.ONBOARDING_TOUR_DATA,
  STORAGE_KEYS.ONBOARDING_TOUR_DATAMODE,
];

const PROGRESS_STEP = 50;
const DEMO_RESPONSE_DELAY_MS = 150;
export const DEMO_SLOW_RESPONSE_DELAY_MS = 3000;
const SERVER_ERROR = 500;
const PENDING_ONBOARDING = { isSetupPending: true, isApplicationTourPending: true };

export interface DemoScenario {
  rejectLogin: boolean;
  protectionLevel: number;
  noSensors: boolean;
  updateAvailable: boolean;
  failingRequests: string[];
  slowResponses: boolean;
}

export const DEMO_FAILING_REQUESTS = [
  { request: 'GET /Sensor/GetSensorData', label: 'demo-control-fail-sensors' },
  { request: 'GET /System/GetSystemInformation', label: 'demo-control-fail-system-information' },
  {
    request: 'PUT /ApplicationSettings/SaveApplicationSettings',
    label: 'demo-control-fail-basic-settings',
  },
  {
    request: 'PATCH /AdvancedApplicationSettings/UpdateGeneralSettings',
    label: 'demo-control-fail-general-settings',
  },
];

type DemoState = Pick<
  MockBackend,
  | 'protectionLevel'
  | 'onboarding'
  | 'sensors'
  | 'basicSettings'
  | 'advancedSettings'
  | 'versions'
  | 'loginSucceeds'
  | 'overrides'
> & { responseDelayMs: number };

@Injectable({ providedIn: 'root' })
export class DemoBackend extends MockBackend {
  responseDelayMs = DEMO_RESPONSE_DELAY_MS;

  private readonly storage = inject(DOCUMENT).defaultView!.localStorage;

  constructor() {
    super({ progressStep: PROGRESS_STEP });
    this.onboarding = ApiMocks.onboarding(PENDING_ONBOARDING);
    Object.assign(this, this.savedState());
  }

  override handle(request: MockRequest): MockResponse {
    const response = super.handle(request);
    if (request.method !== 'GET') {
      this.save();
    }
    return response;
  }

  scenario(): DemoScenario {
    return {
      rejectLogin: !this.loginSucceeds,
      protectionLevel: this.protectionLevel,
      noSensors: this.sensors.length === 0,
      updateAvailable: this.versions.some(
        ({ localVersion, remoteVersion }) => localVersion !== remoteVersion,
      ),
      failingRequests: Object.keys(this.overrides).filter(
        (request) => this.overrides[request].response.status === SERVER_ERROR,
      ),
      slowResponses: this.responseDelayMs === DEMO_SLOW_RESPONSE_DELAY_MS,
    };
  }

  applyScenario(scenario: DemoScenario): void {
    this.signOut();
    this.loginSucceeds = !scenario.rejectLogin;
    this.protectionLevel = scenario.protectionLevel;

    if (scenario.noSensors) {
      this.sensors = [];
    } else if (this.sensors.length === 0) {
      this.sensors = ApiMocks.sensorList();
    }

    if (scenario.updateAvailable) {
      this.versions = ApiMocks.versions();
    } else {
      this.versions = this.versions.map((version) => ({
        ...version,
        remoteVersion: version.localVersion,
      }));
    }

    this.overrides = Object.fromEntries([
      ...Object.entries(this.overrides).filter(
        ([, { response }]) => response.status !== SERVER_ERROR,
      ),
      ...scenario.failingRequests.map((request): [string, MockOverride] => [
        request,
        { response: { status: SERVER_ERROR } },
      ]),
    ]);

    this.responseDelayMs = scenario.slowResponses
      ? DEMO_SLOW_RESPONSE_DELAY_MS
      : DEMO_RESPONSE_DELAY_MS;
    this.save();
  }

  restartOnboarding(): void {
    this.onboarding = ApiMocks.onboarding(PENDING_ONBOARDING);
    this.save();
  }

  skipOnboarding(): void {
    this.onboarding = ApiMocks.onboarding();
    ONBOARDING_APP_KEYS.forEach((key) => this.storage.removeItem(key));
    this.save();
  }

  reset(): void {
    const appKeys: string[] = Object.values(STORAGE_KEYS);
    Object.keys(this.storage)
      .filter(
        (key) =>
          key === DEMO_STORAGE_KEY ||
          key === PERMISSION_CACHE_KEY ||
          appKeys.includes(key) ||
          key.startsWith(STORAGE_KEYS.TIMER_PREFIX),
      )
      .forEach((key) => this.storage.removeItem(key));
  }

  private signOut(): void {
    this.storage.removeItem(STORAGE_KEYS.TOKEN_STORAGE);
    this.storage.removeItem(PERMISSION_CACHE_KEY);
  }

  private savedState(): Partial<DemoState> {
    const saved = this.storage.getItem(DEMO_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Partial<DemoState>) : {};
  }

  private save(): void {
    const {
      protectionLevel,
      onboarding,
      sensors,
      basicSettings,
      advancedSettings,
      versions,
      loginSucceeds,
      overrides,
      responseDelayMs,
    } = this;
    const state: DemoState = {
      protectionLevel,
      onboarding,
      sensors,
      basicSettings,
      advancedSettings,
      versions,
      loginSucceeds,
      overrides,
      responseDelayMs,
    };
    this.storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  }
}
