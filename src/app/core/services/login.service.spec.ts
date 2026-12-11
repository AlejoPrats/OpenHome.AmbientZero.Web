import { TestBed } from '@angular/core/testing';
import { TuiDialogService } from '@taiga-ui/core';
import { of } from 'rxjs';

import { LoginService } from './login.service';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('LoginService', () => {
  let service: LoginService;
  let open: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    open = vi.fn(() => of(true));
    TestBed.configureTestingModule({
      imports: [getTranslationModuleMock()],
      providers: [{ provide: TuiDialogService, useValue: { open } }],
    });
    service = TestBed.inject(LoginService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open the login dialog with its title', async () => {
    expect(await service.openLoginModal()).toBe(true);
    expect(open.mock.calls[0][1]).toMatchObject({ label: 'login-title' });
  });

  it('should open a single dialog when it is requested twice', async () => {
    await Promise.all([service.openLoginModal(), service.openLoginModal()]);

    expect(open).toHaveBeenCalledTimes(1);
  });
});
