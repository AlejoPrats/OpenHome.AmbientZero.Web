import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Mock, vi } from 'vitest';

import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { DemoBackend } from './demo-backend';
import { DemoBannerComponent } from './demo-banner.component';

describe('DemoBannerComponent', () => {
  let fixture: ComponentFixture<DemoBannerComponent>;
  let reset: Mock<() => void>;
  let reload: Mock<() => void>;
  let http: HttpTestingController;

  const getResetButton = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.trim() === 'demo-reset')!;

  const getVersion = () =>
    (fixture.nativeElement as HTMLElement).querySelector('.version')?.textContent?.trim();

  beforeEach(async () => {
    reset = vi.fn();
    reload = vi.fn();
    vi.stubGlobal('location', { reload });

    await TestBed.configureTestingModule({
      imports: [DemoBannerComponent, getTranslationModuleMock()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: DemoBackend, useValue: { reset } },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DemoBannerComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should name the banner after the demo', () => {
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('aside')!.getAttribute('aria-label'),
    ).toBe('demo-banner-label');
  });

  it('should offer a short label for phones and a wide one for larger screens', () => {
    expect(
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('strong')).map((element) =>
        element.textContent?.trim(),
      ),
    ).toEqual(['demo-label-short', 'demo-label-wide']);
  });

  it('should offer resetting the demo', () => {
    expect(getResetButton().textContent!.trim()).toBe('demo-reset');
  });

  it('should clear the demo data and reload when reset', () => {
    getResetButton().click();

    expect(reset).toHaveBeenCalled();
    expect(reload).toHaveBeenCalled();
  });

  describe('when the version file is available', () => {
    beforeEach(async () => {
      http.expectOne('version.json').flush({ version: '1.2.3', isRelease: false });
      await fixture.whenStable();
    });

    it('should show the frontend version', () => {
      expect(getVersion()).toBe('v1.2.3');
    });
  });

  describe('when the version file is missing', () => {
    beforeEach(async () => {
      http.expectOne('version.json').flush('', { status: 404, statusText: 'Not Found' });
      await fixture.whenStable();
    });

    it('should leave the version out', () => {
      expect(getVersion()).toBeUndefined();
    });

    it('should still offer resetting the demo', () => {
      expect(getResetButton()).toBeTruthy();
    });
  });
});
