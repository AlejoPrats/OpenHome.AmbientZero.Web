import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let transloco: TranslocoService;

  const createService = () => {
    service = TestBed.inject(LanguageService);
    transloco = TestBed.inject(TranslocoService);
  };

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
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    createService();

    expect(service).toBeTruthy();
  });

  it('should switch the app to the chosen language and remember it', () => {
    createService();

    service.use('es');

    expect(transloco.getActiveLang()).toBe('es');
    expect(service.active()).toBe('es');
    expect(localStorage.getItem('language')).toBe('es');
  });

  it('should ignore a language the app does not offer', () => {
    createService();

    service.use('fr');

    expect(transloco.getActiveLang()).toBe('en');
    expect(localStorage.getItem('language')).toBeNull();
  });

  it('should open in the language chosen in a previous visit', () => {
    localStorage.setItem('language', 'es');
    createService();

    service.restore();

    expect(transloco.getActiveLang()).toBe('es');
  });

  it('should keep the default language when the remembered one is not offered', () => {
    localStorage.setItem('language', 'fr');
    createService();

    service.restore();

    expect(transloco.getActiveLang()).toBe('en');
  });
});
