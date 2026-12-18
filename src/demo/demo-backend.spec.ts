import { TestBed } from '@angular/core/testing';

import { MockRequest } from 'mock-api/mock-backend';
import { DemoBackend } from './demo-backend';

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

  it('should go back to the initial data and clear the app storage when reset', () => {
    const initialIds = sensorIds();
    backend.handle(request('DELETE', '/Sensor/DeleteSensor', { sensorId: String(initialIds[0]) }));
    localStorage.setItem('hidden_sensors', '["sensor-1"]');

    backend.reset();
    backend = createBackend();

    expect(sensorIds()).toEqual(initialIds);
    expect(localStorage.getItem('hidden_sensors')).toBeNull();
  });
});
