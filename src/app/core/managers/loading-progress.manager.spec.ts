import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { LoadingService } from '../services/loading.service';
import { LoadingProgressManager, MAX_PROGRESS_FAILURES } from './loading-progress.manager';

describe('LoadingProgressManager', () => {
  let manager: LoadingProgressManager;
  let loadingService: LoadingService;
  let http: HttpTestingController;

  const progressUrl = (url: string) => url.startsWith('/api/system/GetProgress');

  const startLongLoading = () => {
    loadingService.longLoadingOn();
    TestBed.tick();
    vi.advanceTimersByTime(7000);
  };

  const nextPoll = () => vi.advanceTimersByTime(10000);

  const respondNotFound = () =>
    http
      .expectOne((request) => progressUrl(request.url))
      .flush(null, { status: 404, statusText: 'Not Found' });

  const respondProgress = (body: object) =>
    http.expectOne((request) => progressUrl(request.url)).flush(body);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    manager = TestBed.inject(LoadingProgressManager);
    loadingService = TestBed.inject(LoadingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should create', () => {
    expect(manager).toBeTruthy();
  });

  it(`should stop polling and fail after ${MAX_PROGRESS_FAILURES} failed requests in a row`, () => {
    startLongLoading();
    respondNotFound();
    nextPoll();
    respondNotFound();
    expect(manager.failed()).toBe(false);

    nextPoll();
    respondNotFound();
    nextPoll();

    expect(manager.failed()).toBe(true);
    http.expectNone((request) => progressUrl(request.url));
  });

  it('should treat a response without a percentage as a failed request', () => {
    startLongLoading();
    for (let attempt = 0; attempt < MAX_PROGRESS_FAILURES; attempt++) {
      respondProgress({ error: 'No such file or directory' });
      nextPoll();
    }

    expect(manager.failed()).toBe(true);
  });

  it('should keep polling when a successful response arrives between failures', () => {
    startLongLoading();
    respondNotFound();
    nextPoll();
    respondNotFound();
    nextPoll();
    respondProgress({ Percentage: 40, Status: 'Exporting', Message: [] });
    nextPoll();
    respondNotFound();
    nextPoll();

    expect(manager.failed()).toBe(false);
    expect(manager.progress()?.Percentage).toBe(40);
    http.expectOne((request) => progressUrl(request.url));
  });

  it('should stop polling once the progress reaches 100', () => {
    startLongLoading();
    respondProgress({ Percentage: 100, Status: 'Done', Message: [] });
    nextPoll();

    http.expectNone((request) => progressUrl(request.url));
  });

  it('should clear the failure when the long loading is closed', () => {
    startLongLoading();
    for (let attempt = 0; attempt < MAX_PROGRESS_FAILURES; attempt++) {
      respondNotFound();
      nextPoll();
    }

    loadingService.longLoadingOff();
    TestBed.tick();

    expect(manager.failed()).toBe(false);
  });
});
