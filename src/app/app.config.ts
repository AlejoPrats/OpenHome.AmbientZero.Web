import { provideTaiga } from '@taiga-ui/core';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  isDevMode,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEchartsCore } from 'ngx-echarts';

import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { httpInterceptors } from './core/interceptors/http-interceptors';
import { provideTransloco } from '@jsverse/transloco';
import { TranslocoHttpLoader } from './transloco-loader';
import { provideTaigaLanguage } from './core/providers/taiga-language.provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideTaiga(),
    provideTaigaLanguage(),
    provideHttpClient(withFetch(), withInterceptors(httpInterceptors)),
    provideEchartsCore({
      echarts: () => import('./features/pages/temperature-chart/echarts/echarts-core'),
    }),
    provideTransloco({
      config: {
        availableLangs: ['en', 'es', 'fr', 'zh'],
        defaultLang: 'en',
        fallbackLang: 'en',
        missingHandler: { useFallbackTranslation: true },
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslocoHttpLoader,
    }),
  ],
};
