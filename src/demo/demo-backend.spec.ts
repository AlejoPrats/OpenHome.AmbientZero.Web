import { TestBed } from '@angular/core/testing';

import { VersionResponse } from 'app/shared/interfaces/version-response';
import { ProtectionLevel } from 'mock-api/api-mocks';
import { MockRequest } from 'mock-api/mock-backend';
import { DemoBackend, DemoScenario } from './demo-backend';

describe('DemoBackend', () => {
  let backend: DemoBackend;

  const request = (
    method: string,
    path: string,
    query: Record<string, string> = {},
  ): MockRequest => ({
    method,
    path,
    query: new URLSearchParams(query),
    body: null,
  });

  const createBackend = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(DemoBackend);
  };

  const sensorIds = () =>
    (backend.handle(request('GET', '/Sensor/GetSensorData')).body as { id: number }[]).map(
      ({ id }) => id,
    );

  const outdatedModules = () =>
    (backend.handle(request('GET', '/Versioning/GetVersions')).body as VersionResponse[]).filter(
      ({ localVersion, remoteVersion }) => localVersion !== remoteVersion,
    );

  const scenarioWith = (changes: Partial<DemoScenario>): DemoScenario => ({
    rejectLogin: false,
    protectionLevel: ProtectionLevel.Open,
    noSensors: false,
    updateAvailable: true,
    failingRequests: [],
    slowResponses: false,
    ...changes,
  });

  beforeEach(() => {
    localStorage.clear();
    backend = createBackend();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(backend).toBeTruthy();
  });

  it('should start with the onboarding setup and tour pending on the first visit', () => {
    expect(backend.handle(request('GET', '/Onboarding/ValidateOnboarding')).body).toEqual({
      isSetupPending: true,
      isApplicationTourPending: true,
    });
  });

  it('should keep changes after the app reloads', () => {
    const [firstId, ...remainingIds] = sensorIds();
    backend.handle(request('DELETE', '/Sensor/DeleteSensor', { sensorId: String(firstId) }));

    backend = createBackend();

    expect(sensorIds()).toEqual(remainingIds);
  });

  describe('signed-in state', () => {
    beforeEach(() => {
      localStorage.setItem('token', 'token-value');
      localStorage.setItem('permission_mode', '{"protectionMode":2,"expiresAt":9999999999999}');
    });

    it.each`
      key
      ${'token'}
      ${'permission_mode'}
    `('should remove the saved $key when the demo is reset', ({ key }) => {
      backend.reset();

      expect(localStorage.getItem(key)).toBeNull();
    });

    it.each`
      key
      ${'token'}
      ${'permission_mode'}
    `('should remove the saved $key when a scenario is applied', ({ key }) => {
      backend.applyScenario(scenarioWith({}));

      expect(localStorage.getItem(key)).toBeNull();
    });
  });

  it('should go back to the initial data and clear the app storage when reset', () => {
    const initialIds = sensorIds();
    backend.handle(request('DELETE', '/Sensor/DeleteSensor', { sensorId: String(initialIds[0]) }));
    localStorage.setItem('hidden_sensors', '["sensor-1"]');

    backend.reset();
    backend = createBackend();

    expect(sensorIds()).toEqual(initialIds);
    expect(localStorage.getItem('hidden_sensors')).toBeNull();
  });

  describe('scenario', () => {
    it('should keep the applied scenario after the app reloads', () => {
      const applied = scenarioWith({
        rejectLogin: true,
        protectionLevel: ProtectionLevel.All,
        noSensors: true,
        updateAvailable: false,
        failingRequests: ['GET /System/GetSystemInformation'],
        slowResponses: true,
      });
      backend.applyScenario(applied);

      backend = createBackend();

      expect(backend.scenario()).toEqual(applied);
    });

    it('should answer a failing request with a server error', () => {
      backend.applyScenario(scenarioWith({ failingRequests: ['GET /Sensor/GetSensorData'] }));

      expect(backend.handle(request('GET', '/Sensor/GetSensorData')).status).toBe(500);
    });

    it('should load the sensors again when their server error is turned off', () => {
      backend.applyScenario(scenarioWith({ failingRequests: ['GET /Sensor/GetSensorData'] }));

      backend.applyScenario(scenarioWith({ failingRequests: [] }));

      expect(backend.handle(request('GET', '/Sensor/GetSensorData')).status).toBe(200);
    });

    it('should answer no sensors when the scenario has none', () => {
      backend.applyScenario(scenarioWith({ noSensors: true }));

      expect(sensorIds()).toEqual([]);
    });

    it('should bring the sample sensors back when the scenario has sensors again', () => {
      backend.applyScenario(scenarioWith({ noSensors: true }));

      backend.applyScenario(scenarioWith({ noSensors: false }));

      expect(sensorIds().length).toBeGreaterThan(0);
    });

    it('should show no module with a newer version when no update is available', () => {
      backend.applyScenario(scenarioWith({ updateAvailable: false }));

      expect(outdatedModules()).toEqual([]);
    });

    it('should show a module with a newer version when an update is available again', () => {
      backend.applyScenario(scenarioWith({ updateAvailable: false }));

      backend.applyScenario(scenarioWith({ updateAvailable: true }));

      expect(outdatedModules().length).toBeGreaterThan(0);
    });

    it('should show the onboarding after the reload when "Run again" is chosen', () => {
      backend.handle(request('PATCH', '/Onboarding/FinishOnboardingSetup'));
      backend.handle(request('PATCH', '/Onboarding/FinishOnboardingTour'));

      backend.restartOnboarding();
      backend = createBackend();

      expect(backend.handle(request('GET', '/Onboarding/ValidateOnboarding')).body).toEqual({
        isSetupPending: true,
        isApplicationTourPending: true,
      });
    });
  });

  describe('skipping onboarding', () => {
    beforeEach(() => {
      localStorage.setItem('onboarding_setup_pending', 'true');
      localStorage.setItem('onboarding_tour_pending', 'true');
      localStorage.setItem('onboarding_step', '2');
      localStorage.setItem('onboarding_tour_data', '{}');
      localStorage.setItem('onboarding_tour_datamode', 'demo');
    });

    it('should mark the onboarding setup and tour as done', () => {
      backend.skipOnboarding();

      expect(backend.handle(request('GET', '/Onboarding/ValidateOnboarding')).body).toEqual({
        isSetupPending: false,
        isApplicationTourPending: false,
      });
    });

    it.each`
      key
      ${'onboarding_setup_pending'}
      ${'onboarding_tour_pending'}
      ${'onboarding_step'}
      ${'onboarding_tour_data'}
      ${'onboarding_tour_datamode'}
    `('should remove the saved $key from the app storage', ({ key }) => {
      backend.skipOnboarding();

      expect(localStorage.getItem(key)).toBeNull();
    });

    it('should keep the onboarding done after the app reloads', () => {
      backend.skipOnboarding();

      backend = createBackend();

      expect(backend.handle(request('GET', '/Onboarding/ValidateOnboarding')).body).toEqual({
        isSetupPending: false,
        isApplicationTourPending: false,
      });
    });
  });
});
