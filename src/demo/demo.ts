import { HashLocationStrategy, LocationStrategy } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import {
  APP_BOOTSTRAP_LISTENER,
  ApplicationRef,
  createComponent,
  DOCUMENT,
  EnvironmentInjector,
  EnvironmentProviders,
  inject,
  Provider,
} from '@angular/core';

import { DemoBannerComponent } from './demo-banner.component';
import { demoInterceptor } from './demo.interceptor';

export const demoInterceptors: HttpInterceptorFn[] = [demoInterceptor];

export const demoProviders: (Provider | EnvironmentProviders)[] = [
  { provide: LocationStrategy, useClass: HashLocationStrategy },
  {
    provide: APP_BOOTSTRAP_LISTENER,
    multi: true,
    useFactory: () => {
      const applicationRef = inject(ApplicationRef);
      const environmentInjector = inject(EnvironmentInjector);
      const document = inject(DOCUMENT);
      return () => {
        const banner = createComponent(DemoBannerComponent, { environmentInjector });
        (document.querySelector('tui-root') ?? document.body).appendChild(
          banner.location.nativeElement,
        );
        applicationRef.attachView(banner.hostView);
      };
    },
  },
];
