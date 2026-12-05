import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Translation, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { of, Subject } from 'rxjs';

import { LocalStorageService } from 'app/core/services/local-storage.service';
import { ThemeService } from 'app/core/services/theme.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { TourDriverOptions, TourDriverService } from '../adapters/tour-driver.service';
import { TourPopover } from '../adapters/tour-popover';
import { OnboardingService } from './onboarding.service';

@Component({ template: 'Step content' })
class StepComponent {}

describe('OnboardingService', () => {
  let service: OnboardingService;
  let localStorageService: LocalStorageService;
  let tourTranslations: Subject<Translation>;
  let selectTranslation: ReturnType<typeof vi.spyOn>;
  let navigate: ReturnType<typeof vi.fn>;
  let finishOnboardingTour: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;
  let tourDriver: {
    start: ReturnType<typeof vi.fn<(options: TourDriverOptions, stepIndex: number) => void>>;
    resume: ReturnType<typeof vi.fn>;
    next: ReturnType<typeof vi.fn>;
    previous: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    activeIndex: ReturnType<typeof vi.fn>;
    clickActiveElement: ReturnType<typeof vi.fn>;
  };
  let popover: Pick<TourPopover, 'setTheme' | 'setTitle' | 'addButton' | 'replaceContent'>;
  let host: HTMLElement;

  const startedOptions = () => tourDriver.start.mock.lastCall![0];
  const renderStep = (index: number) =>
    startedOptions().steps[index].onRender(popover as TourPopover);
  const pressSkip = () => vi.mocked(popover.addButton).mock.lastCall![1]();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    tourTranslations = new Subject<Translation>();
    navigate = vi.fn();
    finishOnboardingTour = vi.fn(() => of(undefined));
    openDialog = vi.fn(() => of(false));
    tourDriver = {
      start: vi.fn(),
      resume: vi.fn(),
      next: vi.fn(),
      previous: vi.fn(),
      stop: vi.fn(),
      activeIndex: vi.fn(() => 2),
      clickActiveElement: vi.fn(),
    };
    host = document.createElement('div');
    popover = {
      setTheme: vi.fn(),
      setTitle: vi.fn(),
      addButton: vi.fn(),
      replaceContent: vi.fn(() => host),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {}, es: {} } })],
      providers: [
        { provide: Router, useValue: { navigate } },
        { provide: TourDriverService, useValue: tourDriver },
        { provide: OnboardingSetupService, useValue: { finishOnboardingTour } },
        { provide: TuiResponsiveDialogService, useValue: { open: openDialog } },
        { provide: ThemeService, useValue: { resolvedTheme: () => 'dark' } },
      ],
    });
    const transloco = TestBed.inject(TranslocoService);
    selectTranslation = vi.spyOn(transloco, 'selectTranslation').mockReturnValue(tourTranslations);
    vi.spyOn(transloco, 'selectTranslate').mockImplementation((key) => of(`translated.${key}`));
    localStorageService = TestBed.inject(LocalStorageService);
    service = TestBed.inject(OnboardingService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('on initialize', () => {
    it('should load the tour translations for the active language', () => {
      expect(selectTranslation).toHaveBeenCalledWith('onboarding/en');
    });

    it('should listen for the tour translations until they are loaded', () => {
      expect(tourTranslations.observed).toBe(true);
    });

    it('should stop listening once the tour translations are loaded', () => {
      tourTranslations.next({ next: 'Next' });

      expect(tourTranslations.observed).toBe(false);
    });
  });

  describe('navigation', () => {
    it('should move to the next step', () => {
      service.nextStep();

      expect(tourDriver.next).toHaveBeenCalledTimes(1);
    });

    it('should move to the previous step', () => {
      service.previousStep();

      expect(tourDriver.previous).toHaveBeenCalledTimes(1);
    });
  });

  describe('start', () => {
    beforeEach(() => {
      service.addStepCollection([
        {
          element: '#nav-help',
          title: 'help-nav',
          description: 'help-nav-desc',
          position: 'right',
        },
        { title: 'chart', navigateTo: '/chart', data: { id: 1 }, shouldClick: true },
        { title: 'setup', component: StepComponent, canInteract: true },
      ]);
    });

    it('should not start the tour before its translations are loaded', async () => {
      service.start();
      await vi.advanceTimersByTimeAsync(500);

      expect(tourDriver.start).not.toHaveBeenCalled();
    });

    describe('when the translations are loaded', () => {
      beforeEach(async () => {
        localStorageService.setOnboardingStep(1);
        service.start();
        tourTranslations.next({ next: 'Next' });
        await vi.advanceTimersByTimeAsync(100);
      });

      it('should start the tour at the saved step', () => {
        expect(tourDriver.start).toHaveBeenCalledExactlyOnceWith(expect.anything(), 1);
      });

      it('should describe each step to the tour', () => {
        expect(startedOptions().steps).toMatchObject([
          { element: '#nav-help', side: 'right', canInteract: false },
          { element: undefined, side: 'bottom', canInteract: false },
          { element: undefined, side: 'bottom', canInteract: true },
        ]);
      });

      it('should show the translated title of a step', () => {
        renderStep(0);

        expect(popover.setTitle).toHaveBeenCalledWith('translated.help-nav');
      });

      it('should show a step in the app theme', () => {
        renderStep(0);

        expect(popover.setTheme).toHaveBeenCalledWith('dark');
      });

      it('should open the page of a step', () => {
        renderStep(1);

        expect(navigate).toHaveBeenCalledWith(['/chart']);
      });

      it('should use the sample data of a step', () => {
        renderStep(1);

        expect(localStorageService.getOnboardingTourDataMode()).toBe(true);
        expect(localStorageService.getOnboardingTourData()).toEqual({ id: 1 });
      });

      it('should click the element of a step that asks for it', () => {
        renderStep(1);

        expect(tourDriver.clickActiveElement).toHaveBeenCalledTimes(1);
      });

      it('should show the component of a step', () => {
        renderStep(2);

        expect(host.textContent).toBe('Step content');
      });

      it('should not offer to skip the tour during the setup', () => {
        localStorageService.setOnboardingRunning(true);
        localStorageService.setOnboardingSetupStatus(true);

        renderStep(0);

        expect(popover.addButton).not.toHaveBeenCalled();
      });

      describe('when the tour is skipped', () => {
        beforeEach(() => {
          localStorageService.setOnboardingRunning(true);
          localStorageService.setOnboardingSetupStatus(false);
          renderStep(0);
        });

        it('should close the tour while it asks for confirmation', () => {
          pressSkip();

          expect(tourDriver.stop).toHaveBeenCalledTimes(1);
          expect(openDialog).toHaveBeenCalledTimes(1);
        });

        it('should resume the same step when the answer is no', () => {
          pressSkip();

          expect(tourDriver.resume).toHaveBeenCalledWith(2);
          expect(finishOnboardingTour).not.toHaveBeenCalled();
        });

        it('should finish the tour when the answer is yes', () => {
          openDialog.mockReturnValue(of(true));

          pressSkip();

          expect(finishOnboardingTour).toHaveBeenCalledTimes(1);
          expect(localStorageService.getOnboaringTourStatus()).toBe(false);
        });
      });
    });
  });
});
