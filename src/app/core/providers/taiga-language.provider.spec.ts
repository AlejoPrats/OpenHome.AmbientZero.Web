import { Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TUI_LANGUAGE, TuiLanguage } from '@taiga-ui/i18n';

import { provideTaigaLanguage } from './taiga-language.provider';

describe('provideTaigaLanguage', () => {
  let transloco: TranslocoService;
  let taigaLanguage: Signal<TuiLanguage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, es: {} },
          translocoConfig: { availableLangs: ['en', 'es'], defaultLang: 'en' },
        }),
      ],
      providers: [provideTaigaLanguage()],
    });
    transloco = TestBed.inject(TranslocoService);
    taigaLanguage = TestBed.inject(TUI_LANGUAGE) as Signal<TuiLanguage>;
  });

  it('should start in the default language', () => {
    expect(taigaLanguage().name).toBe('english');
  });

  it('should follow the language of the app', async () => {
    transloco.setActiveLang('es');

    await vi.waitFor(() => expect(taigaLanguage().name).toBe('spanish'));
  });

  it('should go back to the default language with the app', async () => {
    transloco.setActiveLang('es');
    await vi.waitFor(() => expect(taigaLanguage().name).toBe('spanish'));

    transloco.setActiveLang('en');

    expect(taigaLanguage().name).toBe('english');
  });
});
