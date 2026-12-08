import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { OnboardingValidationResult } from '../interfaces/onboarding-validation-result';

import { OnboardingSetupService } from './onboarding-setup.service';

describe('OnboardingSetupService', () => {
  const validateUrl = '/api/Onboarding/ValidateOnboarding';
  let service: OnboardingSetupService;
  let http: HttpTestingController;
  let storage: {
    getOnboaringSetupStatus: ReturnType<typeof vi.fn>;
    getOnboaringTourStatus: ReturnType<typeof vi.fn>;
    setOnboardingSetupStatus: ReturnType<typeof vi.fn>;
    setOnboardingTourStatus: ReturnType<typeof vi.fn>;
    setOnboardingStep: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    storage = {
      getOnboaringSetupStatus: vi.fn(() => true),
      getOnboaringTourStatus: vi.fn(() => true),
      setOnboardingSetupStatus: vi.fn(),
      setOnboardingTourStatus: vi.fn(),
      setOnboardingStep: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LocalStorageService, useValue: storage },
      ],
    });
    service = TestBed.inject(OnboardingSetupService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not report onboarding as running at first', () => {
    expect(service.isRunning()).toBe(false);
  });

  it.each`
    running
    ${true}
    ${false}
  `(
    'should report onboarding running as $running once set',
    ({ running }: { running: boolean }) => {
      service.setRunning(running);

      expect(service.isRunning()).toBe(running);
    },
  );

  it('should store the status the server returns', async () => {
    const status = firstValueFrom(service.loadOnboardingStatus());

    http.expectOne(validateUrl).flush({ isSetupPending: false, isApplicationTourPending: true });
    await status;

    expect(storage.setOnboardingSetupStatus).toHaveBeenCalledWith(false);
    expect(storage.setOnboardingTourStatus).toHaveBeenCalledWith(true);
  });

  it('should ask the server only once per session', async () => {
    const firstStatus = firstValueFrom(service.loadOnboardingStatus());
    http.expectOne(validateUrl).flush({ isSetupPending: false, isApplicationTourPending: false });
    await firstStatus;

    await firstValueFrom(service.loadOnboardingStatus());

    http.expectNone(validateUrl);
  });

  it('should return the stored status after the server answered', async () => {
    const firstStatus = firstValueFrom(service.loadOnboardingStatus());
    http.expectOne(validateUrl).flush({ isSetupPending: true, isApplicationTourPending: true });
    await firstStatus;
    storage.getOnboaringSetupStatus.mockReturnValue(false);
    storage.getOnboaringTourStatus.mockReturnValue(false);

    const status = await firstValueFrom(service.loadOnboardingStatus());

    expect(status).toEqual<OnboardingValidationResult>({
      isSetupPending: false,
      isApplicationTourPending: false,
    });
  });

  it.each`
    cached   | server   | resets
    ${true}  | ${false} | ${1}
    ${null}  | ${true}  | ${1}
    ${false} | ${false} | ${0}
  `(
    'should restart the saved step $resets time(s) when the cached setup status is $cached and the server says $server',
    async ({ cached, server, resets }) => {
      storage.getOnboaringSetupStatus.mockReturnValue(cached);

      const status = firstValueFrom(service.loadOnboardingStatus());
      http.expectOne(validateUrl).flush({ isSetupPending: server, isApplicationTourPending: true });
      await status;

      expect(storage.setOnboardingStep).toHaveBeenCalledTimes(resets);
    },
  );

  it('should fall back to the stored status when the server fails', async () => {
    storage.getOnboaringSetupStatus.mockReturnValue(null);

    const status = firstValueFrom(service.loadOnboardingStatus());
    http.expectOne(validateUrl).flush(null, { status: 500, statusText: 'Server Error' });

    expect(await status).toEqual<OnboardingValidationResult>({
      isSetupPending: false,
      isApplicationTourPending: true,
    });
  });
});
