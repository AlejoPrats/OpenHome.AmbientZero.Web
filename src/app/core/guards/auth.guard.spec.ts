import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { vi } from 'vitest';

import { authGuard } from './auth.guard';
import { LoginService } from '../services/login.service';
import { ProtectionMode } from '../enums/protection-mode';

describe('authGuard', () => {
  const url = '/api/Auth/GetProtectionMode';
  let httpTesting: HttpTestingController;
  let openLoginModal: ReturnType<typeof vi.fn>;
  let sensorListRoute: ActivatedRouteSnapshot;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  const openSensorList = () => executeGuard(sensorListRoute, {} as RouterStateSnapshot);

  beforeEach(() => {
    localStorage.clear();
    openLoginModal = vi.fn(() => Promise.resolve(false));
    sensorListRoute = {
      data: { protectionLevel: ProtectionMode.Open },
      firstChild: { data: { protectionLevel: ProtectionMode.All }, firstChild: null },
    } as unknown as ActivatedRouteSnapshot;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LoginService, useValue: { openLoginModal } },
      ],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('should open a page from a direct link when the app does not protect it', async () => {
    const canOpen = openSensorList();
    httpTesting.expectOne(url).flush(ProtectionMode.Settings);

    expect(await canOpen).toBe(true);
    expect(openLoginModal).not.toHaveBeenCalled();
  });

  it('should ask for login on a direct link when the app protects every page', async () => {
    const canOpen = openSensorList();
    httpTesting.expectOne(url).flush(ProtectionMode.All);

    expect(await canOpen).toBe(false);
    expect(openLoginModal).toHaveBeenCalled();
  });

  it('should ask for login when the protection mode cannot be loaded', async () => {
    const canOpen = openSensorList();
    httpTesting.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });

    expect(await canOpen).toBe(false);
    expect(openLoginModal).toHaveBeenCalled();
  });
});
