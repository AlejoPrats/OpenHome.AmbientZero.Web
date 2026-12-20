import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { TuiAutoFocus } from '@taiga-ui/cdk';
import {
  TuiButton,
  TuiDialogContext,
  TuiLabel,
  TuiNotificationService,
  TuiTextfield,
  TuiInputDirective,
  TuiInput,
} from '@taiga-ui/core';
import { TuiForm } from '@taiga-ui/layout';
import { injectContext } from '@taiga-ui/polymorpheus';
import { AuthService } from '../../../shared/services/auth.service';
import { LoginRequest } from '../../../shared/models/login-request';
import { LocalStorageService } from '../../services/local-storage.service';
import { TimerService } from '../../services/timer.service';
import { DecimalPipe } from '@angular/common';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-login-modal',
  imports: [
    FormsModule,
    TuiAutoFocus,
    TuiButton,
    TuiForm,
    TuiTextfield,
    TuiInput,
    TuiLabel,
    DecimalPipe,
    TuiInputDirective,
    TranslocoModule,
  ],
  providers: [provideTranslocoScope({ scope: 'components/login-modal', alias: 'loginModal' })],
  templateUrl: './login-modal.component.html',
  styleUrl: './login-modal.component.less',
})
export class LoginModalComponent implements OnInit {
  protected readonly context = injectContext<TuiDialogContext<boolean, boolean>>();
  private readonly authService = inject(AuthService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly notificationService = inject(TuiNotificationService);
  protected readonly timerService = inject(TimerService);

  protected username: string = '';
  protected password: string = '';
  protected value = this.context.data;

  ngOnInit() {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  login() {
    this.authService.login(new LoginRequest(this.username, this.password)).subscribe({
      next: (result) => {
        this.localStorageService.setAuthenticationToken(result!.token);
        this.context.$implicit.next(true);
        this.timerService.clearTimer('login');
        this.localStorageService.clearLoginAttempts();
        this.notificationService
          .open(translate('loginModal.login-successful'), {
            label: translate('loginModal.access-granted'),
            appearance: 'positive',
            block: 'end',
            inline: 'end',
            autoClose: 5000,
          })
          .subscribe();
        this.context.$implicit.complete();
      },
      error: ({ status }: HttpErrorResponse) => {
        if (status !== HttpStatusCode.Forbidden) {
          this.showLoginError('login-unavailable');
          return;
        }

        const attempts = this.localStorageService.getLoginAttempts() + 1;
        this.localStorageService.setLoginAttempts(attempts);
        this.showLoginError('wrong-credentials');
        if (attempts >= 5) {
          this.timerService.setTimer('login', 5 * 60_000); // 5 minutes
          this.localStorageService.clearLoginAttempts(); // reset counter
        }
      },
    });
  }

  private showLoginError(message: 'wrong-credentials' | 'login-unavailable') {
    this.notificationService
      .open(translate(`loginModal.${message}`), {
        label: translate('loginModal.login-failed'),
        appearance: 'negative',
        block: 'end',
        inline: 'end',
        autoClose: 5000,
      })
      .subscribe();
  }
}
