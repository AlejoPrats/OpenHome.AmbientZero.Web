import { TourTarget, tourTargetSelector } from 'app/core/components/onboarding/models/tour-target';
import { Component, DestroyRef, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Translation, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { BehaviorSubject, EMPTY, map, of, Subject } from 'rxjs';

import { LocalStorageService } from 'app/core/services/local-storage.service';
import { ThemeService } from 'app/core/services/theme.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { TourDriverOptions, TourDriverService } from '../adapters/tour-driver.service';
import { TourPopover } from '../adapters/tour-popover';
import { OnboardingService } from './onboarding.service';

const onStepDestroyed = vi.fn();

@Component({ template: 'Step content' })
class StepComponent {
  constructor() {
    inject(DestroyRef).onDestroy(onStepDestroyed);
  }
}

describe('OnboardingService', () => {
  let service: OnboardingService;
  let setRunning: ReturnType<typeof vi.fn>;
  let localStorageService: LocalStorageService;
  let tourTranslations: Subject<Translation>;
  let selectTranslation: ReturnType<typeof vi.spyOn>;
  let navigate: ReturnType<typeof vi.fn>;
  let navigateByUrl: ReturnType<typeof vi.fn>;
  let finishOnboardingTour: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;
  let tourDriver: {
    start: ReturnType<typeof vi.fn<(options: TourDriverOptions, stepIndex: number) => void>>;
    resume: ReturnType<typeof vi.fn>;
    next: ReturnType<typeof vi.fn>;
    previous: ReturnType<typeof vi.fn>;
    stop: ReturnType<typeof vi.fn>;
    activeIndex: ReturnType<typeof vi.fn>;
  };
  let popover: Pick<
    TourPopover,
    | 'setTheme'
    | 'setTitle'
    | 'setDescription'
    | 'setPreviousLabel'
    | 'setNextLabel'
    | 'isLast'
    | 'addButton'
    | 'replaceContent'
  >;
  let host: HTMLElement;
  let firstStepTarget: HTMLElement;
  let tab: HTMLButtonElement;
  let skipButton: HTMLButtonElement;
  let language: BehaviorSubject<string>;

  const startedOptions = () => tourDriver.start.mock.lastCall![0];
  const renderStep = (index: number) =>
    startedOptions().steps[index].onRender(popover as TourPopover);
  const pressSkip = () => vi.mocked(popover.addButton).mock.lastCall![1]();

  beforeEach(() => {
    onStepDestroyed.mockClear();
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0);
      return 0;
    });
    tourTranslations = new Subject<Translation>();
    navigate = vi.fn();
    navigateByUrl = vi.fn();
    finishOnboardingTour = vi.fn(() => of(undefined));
    setRunning = vi.fn();
    openDialog = vi.fn(() => of(false));
    tourDriver = {
      start: vi.fn(),
      resume: vi.fn(),
      next: vi.fn(),
      previous: vi.fn(),
      stop: vi.fn(),
      activeIndex: vi.fn(() => 2),
    };
    host = document.createElement('div');
    skipButton = document.createElement('button');
    language = new BehaviorSubject('en');
    popover = {
      setTheme: vi.fn(),
      setTitle: vi.fn(),
      setDescription: vi.fn(),
      setPreviousLabel: vi.fn(),
      setNextLabel: vi.fn(),
      isLast: false,
      addButton: vi.fn(() => skipButton),
      replaceContent: vi.fn(() => host),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {}, es: {} } })],
      providers: [
        { provide: Router, useValue: { navigate, navigateByUrl, url: '/advancedSettings' } },
        { provide: TourDriverService, useValue: tourDriver },
        {
          provide: OnboardingSetupService,
          useValue: { finishOnboardingTour, setRunning },
        },
        { provide: TuiResponsiveDialogService, useValue: { open: openDialog } },
        { provide: ThemeService, useValue: { resolvedTheme: () => 'dark' } },
      ],
    });
    const transloco = TestBed.inject(TranslocoService);
    selectTranslation = vi.spyOn(transloco, 'selectTranslation').mockReturnValue(tourTranslations);
    vi.spyOn(transloco, 'selectTranslate').mockImplementation(
      (key) =>
        language.pipe(
          map((lang) =>
            Array.isArray(key) ? key.map((item) => `${lang}.${item}`) : `${lang}.${key}`,
          ),
        ) as never,
    );
    localStorageService = TestBed.inject(LocalStorageService);
    service = TestBed.inject(OnboardingService);
  });

  afterEach(() => {
    firstStepTarget?.remove();
    tab?.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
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
      firstStepTarget = document.createElement('a');
      firstStepTarget.dataset['tour'] = TourTarget.NavHelp;
      tab = document.createElement('button');
      tab.dataset['tour'] = TourTarget.AdvancedSettingsNetworkTab;
      document.body.append(firstStepTarget, tab);
      service.addStepCollection([
        {
          target: TourTarget.NavHelp,
          title: 'help-nav',
          description: 'help-nav-desc',
          position: 'right',
        },
        {
          title: 'chart',
          navigateTo: '/chart',
          data: { id: 1 },
          tab: TourTarget.AdvancedSettingsNetworkTab,
        },
        { title: 'setup', component: StepComponent, canInteract: true },
      ]);
    });

    it('should not be running before it starts', () => {
      expect(setRunning).not.toHaveBeenCalled();
    });

    describe('while the translations load', () => {
      beforeEach(() => {
        service.start();
      });

      it('should load the tour translations for the active language', () => {
        expect(selectTranslation).toHaveBeenCalledWith('onboarding/en');
      });

      it('should be running', () => {
        expect(setRunning).toHaveBeenLastCalledWith(true);
      });

      it('should not start the tour yet', () => {
        expect(tourDriver.start).not.toHaveBeenCalled();
      });
    });

    describe('when the element of the first step is not on the page yet', () => {
      beforeEach(() => {
        vi.useFakeTimers({
          toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
        });
        firstStepTarget.remove();
        service.start();
        tourTranslations.next({ next: 'Next' });
      });

      it('should not start the tour yet', () => {
        expect(tourDriver.start).not.toHaveBeenCalled();
      });

      it('should start the tour once the element shows up', async () => {
        document.body.append(firstStepTarget);
        await vi.advanceTimersByTimeAsync(0);

        expect(tourDriver.start).toHaveBeenCalledTimes(1);
      });

      it('should start the tour anyway when the element never shows up', async () => {
        await vi.advanceTimersByTimeAsync(3000);

        expect(tourDriver.start).toHaveBeenCalledTimes(1);
      });
    });

    describe('when the translations are loaded', () => {
      beforeEach(() => {
        localStorageService.setOnboardingStep(1);
        service.start();
        tourTranslations.next({ next: 'Next' });
      });

      it('should stop listening for the tour translations', () => {
        expect(tourTranslations.observed).toBe(false);
      });

      it('should start the tour at the saved step', () => {
        expect(tourDriver.start).toHaveBeenCalledExactlyOnceWith(expect.anything(), 1);
      });

      it('should describe each step to the tour', () => {
        expect(startedOptions().steps).toMatchObject([
          {
            element: tourTargetSelector(TourTarget.NavHelp),
            side: 'right',
            canInteract: false,
            keyboardControl: true,
          },
          { element: undefined, side: 'bottom', canInteract: false, keyboardControl: true },
          { element: undefined, side: 'bottom', canInteract: true, keyboardControl: false },
        ]);
      });

      it('should show the translated title of a step', () => {
        renderStep(0);

        expect(popover.setTitle).toHaveBeenCalledWith('en.help-nav');
      });

      it('should show the translated description of a step', () => {
        renderStep(0);

        expect(popover.setDescription).toHaveBeenCalledWith('en.help-nav-desc');
      });

      it('should keep the component of a step in place of its description', () => {
        renderStep(2);

        expect(popover.setDescription).not.toHaveBeenCalled();
      });

      it('should name the back and next buttons of a step', () => {
        renderStep(0);

        expect(popover.setPreviousLabel).toHaveBeenCalledWith('en.back');
        expect(popover.setNextLabel).toHaveBeenCalledWith('en.next');
      });

      it('should show the finish text on the last step', () => {
        popover = { ...popover, isLast: true };
        renderStep(0);

        expect(popover.setNextLabel).toHaveBeenCalledWith('en.finish');
      });

      describe('when the language changes during a step', () => {
        beforeEach(() => {
          localStorageService.setOnboardingSetupStatus(false);
          renderStep(0);
          language.next('es');
        });

        it('should show the title in the new language', () => {
          expect(popover.setTitle).toHaveBeenLastCalledWith('es.help-nav');
        });

        it('should show the description in the new language', () => {
          expect(popover.setDescription).toHaveBeenLastCalledWith('es.help-nav-desc');
        });

        it('should name the back and next buttons in the new language', () => {
          expect(popover.setPreviousLabel).toHaveBeenLastCalledWith('es.back');
          expect(popover.setNextLabel).toHaveBeenLastCalledWith('es.next');
        });

        it('should label the skip button in the new language', () => {
          expect(skipButton.textContent).toBe('es.skip-tour');
        });
      });

      it('should stop following the language once the tour closes', () => {
        renderStep(0);
        startedOptions().onDestroyed();

        language.next('es');

        expect(popover.setTitle).not.toHaveBeenCalledWith('es.help-nav');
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

      it('should open the tab of a step', () => {
        const openTab = vi.fn();
        tab.addEventListener('click', openTab);

        renderStep(1);

        expect(openTab).toHaveBeenCalledTimes(1);
      });

      it('should show the component of a step', () => {
        renderStep(2);

        expect(host.textContent).toBe('Step content');
      });

      it('should remove the component of a step when the next step shows', () => {
        renderStep(2);

        renderStep(0);

        expect(onStepDestroyed).toHaveBeenCalledTimes(1);
      });

      it('should remove the component of a step when the tour closes', () => {
        renderStep(2);

        startedOptions().onDestroyed();

        expect(onStepDestroyed).toHaveBeenCalledTimes(1);
      });

      describe('when the element of a step is not on its page yet', () => {
        beforeEach(() => {
          vi.useFakeTimers({
            toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
          });
          firstStepTarget.remove();
          renderStep(0);
        });

        it('should show the step again at its element once it shows up', async () => {
          document.body.append(firstStepTarget);
          await vi.advanceTimersByTimeAsync(0);

          expect(tourDriver.resume).toHaveBeenCalledExactlyOnceWith(2);
        });

        it('should keep the step where it is when the element never shows up', async () => {
          await vi.advanceTimersByTimeAsync(3000);
          document.body.append(firstStepTarget);
          await vi.advanceTimersByTimeAsync(0);

          expect(tourDriver.resume).not.toHaveBeenCalled();
        });

        it('should stop waiting for the element once another step shows', async () => {
          renderStep(1);
          document.body.append(firstStepTarget);
          await vi.advanceTimersByTimeAsync(0);

          expect(tourDriver.resume).not.toHaveBeenCalled();
        });
      });

      it('should not offer to skip the tour during the setup', () => {
        localStorageService.setOnboardingSetupStatus(true);

        renderStep(0);

        expect(popover.addButton).not.toHaveBeenCalled();
      });

      describe('when the tour is skipped', () => {
        beforeEach(() => {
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
          expect(setRunning).not.toHaveBeenCalledWith(false);
        });

        it('should resume the same step when the dialog is closed without an answer', () => {
          openDialog.mockReturnValue(EMPTY);

          pressSkip();

          expect(tourDriver.resume).toHaveBeenCalledWith(2);
          expect(finishOnboardingTour).not.toHaveBeenCalled();
        });

        it('should finish the tour when the answer is yes', () => {
          openDialog.mockReturnValue(of(true));

          pressSkip();

          expect(finishOnboardingTour).toHaveBeenCalledTimes(1);
          expect(localStorageService.getOnboaringTourStatus()).toBe(false);
          expect(setRunning).toHaveBeenLastCalledWith(false);
        });

        it('should reload the page without the sample data when the answer is yes', () => {
          openDialog.mockReturnValue(of(true));

          pressSkip();

          expect(navigateByUrl).toHaveBeenCalledWith('/advancedSettings', {
            onSameUrlNavigation: 'reload',
          });
        });
      });

      describe('when the user presses Done on the last step', () => {
        beforeEach(async () => {
          const doneButtonChannel = new BroadcastChannel('tour_finished');
          doneButtonChannel.postMessage('finished');
          doneButtonChannel.close();
          await vi.waitFor(() => expect(finishOnboardingTour).toHaveBeenCalled());
        });

        it('should end the tour', () => {
          expect(setRunning).toHaveBeenLastCalledWith(false);
        });

        it('should stop using the sample data', () => {
          expect(localStorageService.getOnboardingTourDataMode()).toBe(false);
        });

        it('should reload the page without the sample data', () => {
          expect(navigateByUrl).toHaveBeenCalledWith('/advancedSettings', {
            onSameUrlNavigation: 'reload',
          });
        });
      });
    });
  });
});
