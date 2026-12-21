import { APP_BOOTSTRAP_LISTENER, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';

import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { demoProviders } from './demo.provider';
import { DemoService } from './demo.service';

@Component({ template: '' })
class AppComponent {}

describe('demoProviders', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('tui-root');
    document.body.appendChild(root);
    TestBed.configureTestingModule({
      imports: [getTranslationModuleMock()],
      providers: [
        ...demoProviders,
        { provide: DemoService, useValue: { getVersion: () => EMPTY } },
      ],
    });
  });

  afterEach(() => {
    root.remove();
  });

  it('should add the demo banner to the app when it starts', () => {
    const component = TestBed.createComponent(AppComponent);

    TestBed.inject(APP_BOOTSTRAP_LISTENER).forEach((onStart) => onStart(component.componentRef));
    TestBed.tick();

    expect(root.querySelector('app-demo-banner aside')).not.toBeNull();
  });
});
