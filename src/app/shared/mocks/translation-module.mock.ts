import { ModuleWithProviders } from '@angular/core';

import { Translation, TranslocoTestingModule } from '@jsverse/transloco';

export function getTranslationModuleMock(
  translations: Translation = {},
): ModuleWithProviders<TranslocoTestingModule> {
  return TranslocoTestingModule.forRoot({
    langs: { en: translations },
    preloadLangs: false,
    translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
  });
}
