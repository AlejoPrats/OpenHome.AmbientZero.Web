import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let transloco: TranslocoService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {}, es: {} },
          translocoConfig: { availableLangs: ['en', 'es'], defaultLang: 'en' },
        }),
      ],
    });
    service = TestBed.inject(LanguageService);
    transloco = TestBed.inject(TranslocoService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should switch the app to the chosen language and remember it', () => {
    service.use('es');

    expect(transloco.getActiveLang()).toBe('es');
    expect(service.activeLanguage()).toBe('es');
    expect(localStorage.getItem('language')).toBe('es');
  });

  it('should ignore a language the app does not offer', () => {
    service.use('fr');

    expect(transloco.getActiveLang()).toBe('en');
    expect(localStorage.getItem('language')).toBeNull();
  });

  it('should open in the language chosen in a previous visit', () => {
    localStorage.setItem('language', 'es');
    service.restore();

    expect(transloco.getActiveLang()).toBe('es');
  });

  it('should keep the default language when the remembered one is not offered', () => {
    localStorage.setItem('language', 'fr');
    service.restore();

    expect(transloco.getActiveLang()).toBe('en');
  });
});
