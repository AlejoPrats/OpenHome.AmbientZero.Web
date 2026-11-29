import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideTaiga, TuiNotificationService, TuiRoot } from '@taiga-ui/core';
import { of } from 'rxjs';

import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { OnboardingLanguageSelectorComponent } from './onboarding-language-selector.component';
import { OnboardingService } from '../../services/driver.service';
import { ThemeService } from 'app/core/services/theme.service';

@Component({
  imports: [TuiRoot, OnboardingLanguageSelectorComponent],
  template: `<tui-root><app-onboarding-language-selector /></tui-root>`,
})
class HostComponent {}

describe('OnboardingLanguageSelectorComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let component: OnboardingLanguageSelectorComponent;
  let element: HTMLElement;
  let transloco: TranslocoService;

  const nextButton = () =>
    Array.from(element.querySelectorAll<HTMLButtonElement>('footer button')).find((button) =>
      button.textContent?.trim().endsWith('next'),
    )!;
  const option = (name: string) =>
    Array.from(document.querySelectorAll<HTMLElement>('[tuiOption]')).find((item) =>
      item.textContent?.trim().endsWith(name),
    );
  const pick = async (name: string) => {
    element.querySelector<HTMLInputElement>('app-language-selector input')!.click();
    await fixture.whenStable();
    option(name)!.click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [
        HostComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, es: {} },
          translocoConfig: { availableLangs: ['en', 'es'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideTaiga(),
        { provide: ThemeService, useValue: { attr: () => null } },
        { provide: OnboardingService, useValue: { nextStep: vi.fn(), previousStep: vi.fn() } },
        { provide: OnboardingSetupService, useValue: { setLanguage: vi.fn(() => of()) } },
        { provide: TuiNotificationService, useValue: { open: vi.fn(() => of(undefined)) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    element = fixture.nativeElement;
    component = fixture.debugElement.query(
      By.directive(OnboardingLanguageSelectorComponent),
    ).componentInstance;
    transloco = TestBed.inject(TranslocoService);
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should keep Next disabled until a language is picked', () => {
    expect(nextButton().disabled).toBe(true);
  });

  it('should switch the app to the picked language and enable Next', async () => {
    await pick('spanish');

    expect(transloco.getActiveLang()).toBe('es');
    expect(localStorage.getItem('language')).toBe('es');
    expect(nextButton().disabled).toBe(false);
  });
});
