import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { vi } from 'vitest';

import { PermissionCacheService } from './permission-cache.service';
import { ProtectionMode } from '../enums/protection-mode';

describe('PermissionCacheService', () => {
  const url = '/api/Auth/GetProtectionMode';
  let service: PermissionCacheService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PermissionCacheService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load the protection mode from the API on the first visit', async () => {
    const protectionMode = service.getProtectionMode();
    httpTesting.expectOne(url).flush(ProtectionMode.Settings);

    expect(await protectionMode).toBe(ProtectionMode.Settings);
  });

  it('should reuse the protection mode while it is still fresh', async () => {
    const firstLoad = service.getProtectionMode();
    httpTesting.expectOne(url).flush(ProtectionMode.All);
    await firstLoad;

    expect(await service.getProtectionMode()).toBe(ProtectionMode.All);
  });

  it('should reload the protection mode once it expires', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const firstLoad = service.getProtectionMode();
    httpTesting.expectOne(url).flush(ProtectionMode.All);
    await firstLoad;
    vi.advanceTimersByTime(21 * 60 * 1000);

    const reload = service.getProtectionMode();
    httpTesting.expectOne(url).flush(ProtectionMode.None);

    expect(await reload).toBe(ProtectionMode.None);
  });
});
