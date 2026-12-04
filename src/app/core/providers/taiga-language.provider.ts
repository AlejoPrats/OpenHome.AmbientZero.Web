import { FactoryProvider, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { TUI_DEFAULT_LANGUAGE, TUI_LANGUAGE, TuiLanguage } from '@taiga-ui/i18n';
import { catchError, from, of, switchMap } from 'rxjs';

const LANGUAGE_LOADERS: Record<string, () => Promise<TuiLanguage>> = {
  es: () => import('@taiga-ui/i18n/languages/spanish').then((m) => m.TUI_SPANISH_LANGUAGE),
  fr: () => import('@taiga-ui/i18n/languages/french').then((m) => m.TUI_FRENCH_LANGUAGE),
  zh: () => import('@taiga-ui/i18n/languages/chinese').then((m) => m.TUI_CHINESE_LANGUAGE),
};

export function provideTaigaLanguage(): FactoryProvider {
  return {
    provide: TUI_LANGUAGE,
    useFactory: () => {
      const defaultLanguage = inject(TUI_DEFAULT_LANGUAGE);

      return toSignal(
        inject(TranslocoService).langChanges$.pipe(
          switchMap((language) => {
            const load = LANGUAGE_LOADERS[language];
            return load
              ? from(load()).pipe(catchError(() => of(defaultLanguage)))
              : of(defaultLanguage);
          }),
        ),
        { initialValue: defaultLanguage },
      );
    },
  };
}
