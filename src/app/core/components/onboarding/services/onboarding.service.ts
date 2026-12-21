import {
  ApplicationRef,
  ComponentRef,
  DOCUMENT,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  Type,
} from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  defaultIfEmpty,
  EMPTY,
  filter,
  Observable,
  of,
  Subscription,
  switchMap,
  take,
  tap,
  timeout,
} from 'rxjs';
import { OnboardingStep } from '../models/onboarding-step';
import { TourTarget, tourTargetSelector } from '../models/tour-target';
import { Router } from '@angular/router';
import { LocalStorageService } from 'app/core/services/local-storage.service';
import { TuiResponsiveDialogService } from '@taiga-ui/addon-mobile';
import { TUI_CONFIRM, TuiConfirmData } from '@taiga-ui/kit';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { TourDriverService, TourDriverStep } from '../adapters/tour-driver.service';
import { TourPopover } from '../adapters/tour-popover';
import { ONBOARDING_SETUP_STEPS } from '../steps/onboarding_setup_steps';
import { BROADCAST_CHANNEL } from 'app/core/constants/broadcast-channel.constants';
import { ThemeService } from 'app/core/services/theme.service';

const ELEMENT_WAIT_MS = 3000;

@Injectable({ providedIn: 'root' })
export class OnboardingService {
  private route = inject(Router);
  private document = inject(DOCUMENT);
  private injector = inject(EnvironmentInjector);
  private transloco = inject(TranslocoService);
  private localStorageService = inject(LocalStorageService);
  private tourDriver = inject(TourDriverService);
  private steps: OnboardingStep[] = [];
  private dialogs = inject(TuiResponsiveDialogService);
  private onboardingSetupService = inject(OnboardingSetupService);
  private appRef = inject(ApplicationRef);
  private theme = inject(ThemeService);
  private stepTranslation?: Subscription;
  private elementWait?: Subscription;
  private channel = new BroadcastChannel(BROADCAST_CHANNEL.TOUR_FINISH_CHANNEL);
  private stepComponent?: ComponentRef<unknown>;

  constructor() {
    this.channel.onmessage = (event) => {
      if (event.data === 'finished') {
        this.finishTour();
      }
    };
  }

  nextStep() {
    this.tourDriver.next();
  }

  previousStep() {
    this.tourDriver.previous();
  }

  start() {
    this.onboardingSetupService.setRunning(true);
    this.transloco
      .selectTranslation(`onboarding/${this.transloco.getActiveLang()}`)
      .pipe(
        take(1),
        switchMap(() =>
          this.elementShown(this.steps[this.localStorageService.getOnboardingStep()]),
        ),
      )
      .subscribe(() => requestAnimationFrame(() => this.startTour()));
  }

  addStepCollection(stepsToAdd: OnboardingStep[]) {
    this.steps.push(...stepsToAdd);
  }

  hasSteps(): boolean {
    return this.steps.length > 0;
  }

  clearSteps() {
    this.steps = [];
  }

  clearSetupSteps() {
    this.steps = this.steps.filter((step) => !ONBOARDING_SETUP_STEPS.includes(step));
  }

  private startTour() {
    this.tourDriver.start(
      {
        steps: this.steps.map((step) => this.toTourStep(step)),
        onDestroyed: () => this.clearStep(),
      },
      this.localStorageService.getOnboardingStep(),
    );
  }

  private elementShown(step?: OnboardingStep): Observable<unknown> {
    const selector = this.targetSelector(step);

    if (!selector || this.document.querySelector(selector)) {
      return of(undefined);
    }

    return this.elementAdded(selector).pipe(
      timeout({ first: ELEMENT_WAIT_MS, with: () => of(undefined) }),
    );
  }

  private elementAdded(selector: string): Observable<void> {
    return new Observable<void>((subscriber) => {
      const observer = new MutationObserver(() => {
        if (this.document.querySelector(selector)) {
          subscriber.next();
          subscriber.complete();
        }
      });
      observer.observe(this.document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    });
  }

  private showAtElementOnceAdded(selector?: string) {
    if (!selector || this.document.querySelector(selector)) {
      return;
    }

    this.elementWait = this.elementAdded(selector)
      .pipe(timeout({ first: ELEMENT_WAIT_MS, with: () => EMPTY }))
      .subscribe(() => this.tourDriver.resume(this.tourDriver.activeIndex()));
  }

  private toTourStep(step: OnboardingStep): TourDriverStep {
    return {
      element: this.targetSelector(step),
      title: this.t(step.title),
      description: step.description ? this.t(step.description) : 'placeholder',
      side: step.position ?? 'bottom',
      canInteract: step.canInteract ?? false,
      keyboardControl: !step.component,
      onRender: (popover) => this.renderStep(step, popover),
    };
  }

  private openTab(tab?: TourTarget) {
    if (tab) {
      this.document.querySelector<HTMLElement>(tourTargetSelector(tab))?.click();
    }
  }

  private targetSelector(step?: OnboardingStep) {
    return step?.target ? tourTargetSelector(step.target) : undefined;
  }

  private t(key: string) {
    return this.transloco.translate(key, {}, 'onboarding');
  }

  private clearStep() {
    this.stepTranslation?.unsubscribe();
    this.elementWait?.unsubscribe();
    this.stepComponent?.destroy();
    this.stepComponent = undefined;
  }

  private renderStep(step: OnboardingStep, popover: TourPopover) {
    this.clearStep();

    if (step.navigateTo) {
      if (step.data) {
        this.localStorageService.setOnboardingTourDataMode(true);
        this.localStorageService.setOnboardingTourData(step.data);
      }

      this.route.navigate([step.navigateTo]);
    }

    this.showAtElementOnceAdded(this.targetSelector(step));

    this.openTab(step.tab);

    const skipButton = this.localStorageService.getOnboaringSetupStatus()
      ? undefined
      : popover.addButton(this.t('skip-tour'), () => this.confirmSkip());

    popover.setTheme(this.theme.resolvedTheme());

    if (step.component) {
      this.mountComponent(step.component, popover.replaceContent());
    }

    this.followLanguage(step, popover, skipButton);
  }

  private followLanguage(
    step: OnboardingStep,
    popover: TourPopover,
    skipButton?: HTMLButtonElement,
  ) {
    const description = step.component ? undefined : step.description;
    const keys = [step.title, 'back', popover.isLast ? 'finish' : 'next', 'skip-tour'];

    this.stepTranslation = this.transloco
      .selectTranslate<string[]>(description ? [...keys, description] : keys, {}, 'onboarding')
      .subscribe(([title, back, next, skip, translatedDescription]) => {
        popover.setTitle(title);
        popover.setPreviousLabel(back);
        popover.setNextLabel(next);

        if (skipButton) {
          skipButton.textContent = skip;
        }

        if (description) {
          popover.setDescription(translatedDescription);
        }
      });
  }

  private confirmSkip() {
    const confirmDialog: TuiConfirmData = {
      content: this.t('skip-tour-description'),
      yes: this.t('yes'),
      no: this.t('no'),
    };

    this.localStorageService.setOnboardingStep(this.tourDriver.activeIndex());
    this.tourDriver.stop();

    this.dialogs
      .open<boolean>(TUI_CONFIRM, {
        label: this.t('skip-tour-title'),
        size: 's',
        data: confirmDialog,
      })
      .pipe(
        defaultIfEmpty(false),
        tap((confirmed) => {
          if (!confirmed) {
            this.tourDriver.resume(this.localStorageService.getOnboardingStep());
          }
        }),
        filter(Boolean),
        switchMap(() => this.onboardingSetupService.finishOnboardingTour()),
      )
      .subscribe(() => {
        this.localStorageService.finishTourAndCleanStorage();
        this.onboardingSetupService.setRunning(false);
        this.reloadPage();
      });
  }

  private mountComponent(component: Type<unknown>, host: HTMLElement) {
    this.stepComponent = createComponent(component, {
      environmentInjector: this.injector,
    });

    this.appRef.attachView(this.stepComponent.hostView);
    host.appendChild(this.stepComponent.location.nativeElement);
    this.stepComponent.changeDetectorRef.detectChanges();
  }

  private finishTour() {
    this.clearSteps();
    this.localStorageService.setOnboardingTourStatus(false);
    this.localStorageService.setOnboardingTourDataMode(false);
    this.onboardingSetupService.setRunning(false);
    this.onboardingSetupService.finishOnboardingTour().subscribe();
    this.tourDriver.stop();
    this.reloadPage();
  }

  private reloadPage() {
    this.route.navigateByUrl(this.route.url, { onSameUrlNavigation: 'reload' });
  }
}
