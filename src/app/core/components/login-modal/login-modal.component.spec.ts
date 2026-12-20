import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { provideTaiga, TuiNotificationService } from '@taiga-ui/core';

import { AuthService } from 'app/shared/services/auth.service';
import { LoginModalComponent } from './login-modal.component';
import { provideZonelessChangeDetection } from '@angular/core';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('LoginModalComponent', () => {
  let component: LoginModalComponent;
  let fixture: ComponentFixture<LoginModalComponent>;
  let login: ReturnType<typeof vi.fn>;
  let openNotification: ReturnType<typeof vi.fn>;

  const loginButton = () =>
    fixture.nativeElement.querySelector('.footer-buttons button:last-child') as HTMLButtonElement;

  beforeEach(async () => {
    localStorage.clear();
    login = vi.fn(() => of(null));
    openNotification = vi.fn(() => of(undefined));
    await TestBed.configureTestingModule({
      imports: [LoginModalComponent, getTranslationModuleMock()],
      providers: [
        provideZonelessChangeDetection(),
        provideTaiga(),
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: {
            data: false,
            $implicit: { next: () => undefined, complete: () => undefined },
          },
        },
        { provide: AuthService, useValue: { login } },
        { provide: TuiNotificationService, useValue: { open: openNotification } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    problem                | status
    ${'a lost connection'} | ${0}
    ${'a server error'}    | ${500}
    ${'a busy server'}     | ${503}
  `(
    'should say the login is unavailable, without locking it, when it fails 5 times because of $problem',
    async ({ status }) => {
      login.mockReturnValue(throwError(() => new HttpErrorResponse({ status })));

      Array.from({ length: 5 }).forEach(() => loginButton().click());
      await fixture.whenStable();

      expect(openNotification).toHaveBeenLastCalledWith(
        'loginModal.login-unavailable',
        expect.objectContaining({ appearance: 'negative' }),
      );
      expect(loginButton().disabled).toBe(false);
    },
  );
});
