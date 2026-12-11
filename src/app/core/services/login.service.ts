import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { TuiDialogService } from '@taiga-ui/core';
import { combineLatest, switchMap, take } from 'rxjs';
import { PolymorpheusComponent } from '@taiga-ui/polymorpheus';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private modalPromise?: Promise<boolean>;
  private dialog = inject(TuiDialogService);
  private transloco = inject(TranslocoService);

  openLoginModal(): Promise<boolean> {
    if (this.modalPromise) {
      return this.modalPromise;
    }

    this.modalPromise = new Promise<boolean>((resolve) => {
      combineLatest([
        this.transloco.selectTranslate<string>('login-title').pipe(take(1)),
        import('../components/login-modal/login-modal.component'),
      ])
        .pipe(
          switchMap(([label, { LoginModalComponent }]) =>
            this.dialog.open<boolean>(new PolymorpheusComponent(LoginModalComponent), {
              label,
              closable: false,
              dismissible: false,
              size: 'm',
            }),
          ),
        )
        .subscribe({
          next: (result) => resolve(result === true),
          error: () => resolve(false),
          complete: () => resolve(false),
        });
    }).finally(() => {
      this.modalPromise = undefined;
    });

    return this.modalPromise;
  }
}
