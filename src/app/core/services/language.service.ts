import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly transloco = inject(TranslocoService);
  private readonly localStorageService = inject(LocalStorageService);

  readonly activeLanguage = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  use(language: string): void {
    if (!this.transloco.isLang(language)) return;
    this.localStorageService.setLanguage(language);
    this.transloco.setActiveLang(language);
  }

  restore(): void {
    const language = this.localStorageService.getLanguage();
    if (language && this.transloco.isLang(language)) this.transloco.setActiveLang(language);
  }
}
