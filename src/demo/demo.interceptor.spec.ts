import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable, of } from 'rxjs';
import { Mock, vi } from 'vitest';

import { DEMO_SLOW_RESPONSE_DELAY_MS, DemoBackend } from './demo-backend';
import { demoInterceptor } from './demo.interceptor';

describe('demoInterceptor', () => {
  let next: Mock<(request: HttpRequest<unknown>) => Observable<HttpEvent<unknown>>>;

  const interceptor: HttpInterceptorFn = (request, handler) =>
    TestBed.runInInjectionContext(() => demoInterceptor(request, handler));

  const send = (request: HttpRequest<unknown>) => firstValueFrom(interceptor(request, next));

  beforeEach(() => {
    localStorage.clear();
    next = vi.fn(() => of(new HttpResponse({ body: 'from network' })));
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it('should answer after the response delay set in the demo', () => {
    vi.useFakeTimers();
    TestBed.inject(DemoBackend).responseDelayMs = DEMO_SLOW_RESPONSE_DELAY_MS;
    const answer = vi.fn();
    interceptor(new HttpRequest('GET', '/api/Onboarding/ValidateOnboarding'), next).subscribe(
      answer,
    );

    vi.advanceTimersByTime(DEMO_SLOW_RESPONSE_DELAY_MS - 1);
    expect(answer).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(answer).toHaveBeenCalledTimes(1);
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should let requests outside the API reach the network', async () => {
    const response = await send(new HttpRequest('GET', 'i18n/en.json'));

    expect((response as HttpResponse<string>).body).toBe('from network');
  });

  it('should answer API requests without reaching the network', async () => {
    const response = await send(new HttpRequest('GET', '/api/Onboarding/ValidateOnboarding'));

    expect(next).not.toHaveBeenCalled();
    expect((response as HttpResponse<unknown>).body).toEqual({
      isSetupPending: true,
      isApplicationTourPending: true,
    });
  });

  it('should send dates as text like the real API does', async () => {
    const response = await send(new HttpRequest('GET', '/api/Sensor/GetSensorData'));

    const [sensor] = (response as HttpResponse<{ lastReadingTime: unknown }[]>).body!;

    expect(typeof sensor.lastReadingTime).toBe('string');
  });

  it('should fail like the real API for an unknown endpoint', async () => {
    const error = await send(new HttpRequest('GET', '/api/Unknown/Endpoint')).catch(
      (failure: unknown) => failure,
    );

    expect((error as HttpErrorResponse).status).toBe(404);
  });

  it('should send a download as a file with its name', async () => {
    const response = (await send(
      new HttpRequest('GET', '/api/Backup/DownloadBackup', null, { responseType: 'blob' }),
    )) as HttpResponse<Blob>;

    expect(response.body).toBeInstanceOf(Blob);
    expect(response.headers.get('Content-Disposition')).toContain('filename=');
  });
});
