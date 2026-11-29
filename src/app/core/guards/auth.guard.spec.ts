import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRouteSnapshot, CanActivateFn, RouterStateSnapshot } from '@angular/router';
import { vi } from 'vitest';

import { authGuard } from './auth.guard';
import { LoginService } from '../services/login.service';
import { LocalStorageService } from '../services/local-storage.service';
import { ProtectionMode } from '../enums/protection-mode';

describe('authGuard', () => {
  const url = '/api/Auth/GetProtectionMode';
  let httpTesting: HttpTestingController;
  let openLoginModal: ReturnType<typeof vi.fn>;

  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  const openPage = (protectionLevel: ProtectionMode) =>
    executeGuard(
      {
        data: { protectionLevel: ProtectionMode.Open },
        firstChild: { data: { protectionLevel }, firstChild: null },
      } as unknown as ActivatedRouteSnapshot,
      {} as RouterStateSnapshot,
    );

  const logIn = () => {
    const payload = btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }));
    TestBed.inject(LocalStorageService).setAuthenticationToken(`header.${payload}.signature`);
  };

  beforeEach(() => {
    localStorage.clear();
    openLoginModal = vi.fn(() => Promise.resolve(false));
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

  it.each`
    page             | protects        | required                   | app                        | opens    | logins
    ${'settings'}    | ${'no pages'}   | ${ProtectionMode.Settings} | ${ProtectionMode.None}     | ${true}  | ${0}
    ${'settings'}    | ${'settings'}   | ${ProtectionMode.Settings} | ${ProtectionMode.Settings} | ${false} | ${1}
    ${'settings'}    | ${'every page'} | ${ProtectionMode.Settings} | ${ProtectionMode.All}      | ${false} | ${1}
    ${'sensor list'} | ${'settings'}   | ${ProtectionMode.All}      | ${ProtectionMode.Settings} | ${true}  | ${0}
    ${'sensor list'} | ${'every page'} | ${ProtectionMode.All}      | ${ProtectionMode.All}      | ${false} | ${1}
  `(
    'should decide on a direct link to $page when the app protects $protects',
    async ({ required, app, opens, logins }) => {
      const canOpen = openPage(required);
      httpTesting.expectOne(url).flush(app);

      expect(await canOpen).toBe(opens);
      expect(openLoginModal).toHaveBeenCalledTimes(logins);
    },
  );

  it.each`
    page                          | required                  | opens    | logins
    ${'an always protected page'} | ${ProtectionMode.Allways} | ${false} | ${1}
    ${'an open page'}             | ${ProtectionMode.Open}    | ${true}  | ${0}
  `('should decide on $page without loading the app mode', async ({ required, opens, logins }) => {
    const canOpen = await openPage(required);

    httpTesting.expectNone(url);
    expect(canOpen).toBe(opens);
    expect(openLoginModal).toHaveBeenCalledTimes(logins);
  });

  it('should open an always protected page when logged in', async () => {
    logIn();

    const canOpen = await openPage(ProtectionMode.Allways);

    httpTesting.expectNone(url);
    expect(canOpen).toBe(true);
    expect(openLoginModal).not.toHaveBeenCalled();
  });

  it('should ask for login when the protection mode cannot be loaded', async () => {
    const canOpen = openPage(ProtectionMode.All);
    httpTesting.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });

    expect(await canOpen).toBe(false);
    expect(openLoginModal).toHaveBeenCalled();
  });
});
