import { DOCUMENT, inject, Injectable } from '@angular/core';

import { STORAGE_KEYS } from 'app/core/constants/storage-keys.constants';
import { ApiMocks } from 'mock-api/api-mocks';
import { MockBackend, MockRequest, MockResponse } from 'mock-api/mock-backend';

export const DEMO_STORAGE_KEY = 'demo_backend';

const PROGRESS_STEP = 50;

type DemoState = Pick<
  MockBackend,
  'protectionLevel' | 'onboarding' | 'sensors' | 'basicSettings' | 'advancedSettings' | 'versions'
>;

@Injectable({ providedIn: 'root' })
export class DemoBackend extends MockBackend {
  private readonly storage = inject(DOCUMENT).defaultView!.localStorage;

  constructor() {
    super({ progressStep: PROGRESS_STEP });
    this.onboarding = ApiMocks.onboarding({
      isSetupPending: true,
      isApplicationTourPending: true,
    });
    Object.assign(this, this.savedState());
  }

  override handle(request: MockRequest): MockResponse {
    const response = super.handle(request);
    if (request.method !== 'GET') {
      this.save();
    }
    return response;
  }

  reset(): void {
    const appKeys: string[] = Object.values(STORAGE_KEYS);
    Object.keys(this.storage)
      .filter(
        (key) =>
          key === DEMO_STORAGE_KEY ||
          appKeys.includes(key) ||
          key.startsWith(STORAGE_KEYS.TIMER_PREFIX),
      )
      .forEach((key) => this.storage.removeItem(key));
  }

  private savedState(): Partial<DemoState> {
    const saved = this.storage.getItem(DEMO_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Partial<DemoState>) : {};
  }

  private save(): void {
    const { protectionLevel, onboarding, sensors, basicSettings, advancedSettings, versions } =
      this;
    const state: DemoState = {
      protectionLevel,
      onboarding,
      sensors,
      basicSettings,
      advancedSettings,
      versions,
    };
    this.storage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  }
}
