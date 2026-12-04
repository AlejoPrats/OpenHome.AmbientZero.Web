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
          langs: { en: {}, es: {}, fr: {}, zh: {} },
          translocoConfig: { availableLangs: ['en', 'es', 'fr', 'zh'], defaultLang: 'en' },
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

  it.each`
    language | expected
    ${'es'}  | ${'spanish'}
    ${'fr'}  | ${'french'}
    ${'zh'}  | ${'chinese'}
  `('should show $expected when the app is in $language', async ({ language, expected }) => {
    transloco.setActiveLang(language);

    await vi.waitFor(() => expect(taigaLanguage().name).toBe(expected));
  });

  it('should go back to the default language with the app', async () => {
    transloco.setActiveLang('es');
    await vi.waitFor(() => expect(taigaLanguage().name).toBe('spanish'));

    transloco.setActiveLang('en');

    expect(taigaLanguage().name).toBe('english');
  });
});
