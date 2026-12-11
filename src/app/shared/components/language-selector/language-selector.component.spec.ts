import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTaiga, TuiRoot } from '@taiga-ui/core';

import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { LanguageSelectorComponent } from './language-selector.component';

@Component({
  imports: [TuiRoot, LanguageSelectorComponent],
  template: `<tui-root>
    <app-language-selector [selectedLanguage]="selected()" (valueChanged)="picked.set($event)" />
  </tui-root>`,
})
class HostComponent {
  readonly selected = signal<string | null>(null);
  readonly picked = signal<string | undefined>(undefined);
}

describe('LanguageSelectorComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let element: HTMLElement;

  const shownLanguage = () => element.querySelector('.t-template')?.textContent?.trim();
  const option = (name: string) =>
    Array.from(document.querySelectorAll<HTMLElement>('[tuiOption]')).find((item) =>
      item.textContent?.trim().endsWith(name),
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent, getTranslationModuleMock()],
      providers: [provideTaiga()],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(host).toBeTruthy();
  });

  it('should show the language in use', async () => {
    host.selected.set('es');
    await fixture.whenStable();

    expect(shownLanguage()).toMatch(/spanish$/);
  });

  it('should report the language picked from the list', async () => {
    element.querySelector<HTMLInputElement>('input')!.click();
    await fixture.whenStable();

    option('spanish')!.click();
    await fixture.whenStable();

    expect(host.picked()).toBe('es');
    expect(shownLanguage()).toMatch(/spanish$/);
  });
});
