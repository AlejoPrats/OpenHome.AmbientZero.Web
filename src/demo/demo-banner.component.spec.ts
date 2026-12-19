import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Mock, vi } from 'vitest';

import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { DemoBackend } from './demo-backend';
import { DemoBannerComponent } from './demo-banner.component';

describe('DemoBannerComponent', () => {
  let fixture: ComponentFixture<DemoBannerComponent>;
  let reset: Mock<() => void>;
  let reload: Mock<() => void>;

  const getResetButton = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.trim() === 'demo-reset')!;

  beforeEach(async () => {
    reset = vi.fn();
    reload = vi.fn();
    vi.stubGlobal('location', { reload });

    await TestBed.configureTestingModule({
      imports: [DemoBannerComponent, getTranslationModuleMock()],
      providers: [{ provide: DemoBackend, useValue: { reset } }],
    }).compileComponents();

    fixture = TestBed.createComponent(DemoBannerComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should offer resetting the demo', () => {
    expect(getResetButton().textContent!.trim()).toBe('demo-reset');
  });

  it('should clear the demo data and reload when reset', () => {
    getResetButton().click();

    expect(reset).toHaveBeenCalled();
    expect(reload).toHaveBeenCalled();
  });
});
