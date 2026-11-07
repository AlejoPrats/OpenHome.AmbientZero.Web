import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { LoadingIndicatorComponent } from './loading-indicator.component';
import { LoadingService } from 'app/core/services/loading.service';
import { LoadingProgressManager } from 'app/core/managers/loading-progress.manager';
import {
  BROADCAST_CHANNEL,
  LONG_LOADING_MESSAGE,
} from 'app/core/constants/broadcast-channel.constants';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('LoadingIndicatorComponent', () => {
  let component: LoadingIndicatorComponent;
  let fixture: ComponentFixture<LoadingIndicatorComponent>;
  let loadingService: LoadingService;
  let failed: ReturnType<typeof signal<boolean>>;
  let listener: BroadcastChannel;
  let messages: unknown[];

  const closeButton = () =>
    Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === 'en.loading-indicator.close',
    );

  beforeEach(async () => {
    failed = signal(false);
    messages = [];
    listener = new BroadcastChannel(BROADCAST_CHANNEL.LONG_LOADING_CHANNEL);
    listener.onmessage = (event) => messages.push(event.data);

    await TestBed.configureTestingModule({
      imports: [LoadingIndicatorComponent, getTranslationModuleMock()],
      providers: [
        {
          provide: LoadingProgressManager,
          useValue: {
            pipeline: signal(null),
            progress: signal(undefined),
            progressMessages: signal(undefined),
            failed,
          },
        },
      ],
    }).compileComponents();

    loadingService = TestBed.inject(LoadingService);
    loadingService.loadingOn();
    loadingService.longLoadingOn();

    fixture = TestBed.createComponent(LoadingIndicatorComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    listener.close();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not offer to close while the progress is being read', () => {
    expect(closeButton()).toBeUndefined();
  });

  it('should show an error instead of the progress when the progress cannot be read', async () => {
    failed.set(true);
    await fixture.whenStable();

    const alert = fixture.nativeElement.querySelector('[role="alert"]') as HTMLElement;
    expect(alert.textContent).toContain('en.loading-indicator.progressFailed');
    expect(fixture.nativeElement.querySelector('progress')).toBeNull();
    expect(fixture.nativeElement.querySelector('.matrix-text')).toBeNull();
  });

  it('should close the overlay and report the failure when Close is clicked', async () => {
    failed.set(true);
    await fixture.whenStable();

    closeButton()!.click();
    await new Promise((resolve) => setTimeout(resolve));

    expect(loadingService.loading()).toBe(false);
    expect(loadingService.longLoading()).toBe(false);
    expect(messages).toEqual([LONG_LOADING_MESSAGE.FAILED]);
  });
});
