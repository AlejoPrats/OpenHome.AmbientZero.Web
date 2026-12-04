import { inject, Injectable } from '@angular/core';
import type { Driver, DriveStep } from 'driver.js';
import { DRIVER_FACTORY } from './driver-factory.token';
import { TourPopover } from './tour-popover';
import { BROADCAST_CHANNEL } from 'app/core/constants/broadcast-channel.constants';
import { LocalStorageService } from 'app/core/services/local-storage.service';

export type TourSide = 'left' | 'right' | 'top' | 'bottom';

export interface TourDriverStep {
  element?: string;
  title: string;
  description: string;
  side: TourSide;
  canInteract: boolean;
  keyboardControl: boolean;
  onRender: (popover: TourPopover) => void;
}

export interface TourDriverOptions {
  steps: TourDriverStep[];
  nextLabel: string;
  previousLabel: string;
  doneLabel: string;
  onDestroyed: () => void;
}

@Injectable({ providedIn: 'root' })
export class TourDriverService {
  private readonly createDriver = inject(DRIVER_FACTORY);
  private readonly localstorageService = inject(LocalStorageService);
  private driver?: Driver;

  start(options: TourDriverOptions, stepIndex: number): void {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL.TOUR_FINISH_CHANNEL);
    this.driver = this.createDriver({
      animate: true,
      allowClose: false,
      nextBtnText: '→',
      prevBtnText: '←',
      doneBtnText: options.doneLabel,
      onDoneClick: () => {
        channel.postMessage('finished');
        channel.close();
      },
      onHighlighted: () => this.driver?.refresh(),
      onDestroyed: options.onDestroyed,
      steps: options.steps.map((step, index, steps) =>
        this.toDriveStep(
          step,
          options.previousLabel,
          index === steps.length - 1 ? options.doneLabel : options.nextLabel,
        ),
      ),
    });
    this.driver.drive(stepIndex);
  }

  resume(stepIndex: number): void {
    this.driver?.drive(stepIndex);
  }

  next(): void {
    this.driver?.moveNext();
  }

  previous(): void {
    this.driver?.movePrevious();
  }

  stop(): void {
    this.driver?.destroy();
  }

  activeIndex(): number {
    return this.driver?.getActiveIndex() ?? 0;
  }

  clickActiveElement(): void {
    const element = this.driver?.getActiveElement();
    if (element instanceof HTMLElement) element.click();
  }

  private setKeyboardControl(allowKeyboardControl: boolean): void {
    this.driver?.setConfig({ ...this.driver.getConfig(), allowKeyboardControl });
  }

  private toDriveStep(step: TourDriverStep, previousLabel: string, nextLabel: string): DriveStep {
    return {
      element: step.element,
      disableActiveInteraction: !step.canInteract,
      onHighlightStarted: () => this.setKeyboardControl(step.keyboardControl),
      popover: {
        title: step.title,
        description: step.description,
        side: step.side,
        onPopoverRender: (popover) => {
          const tourPopover = new TourPopover(popover);
          tourPopover.setPreviousLabel(previousLabel);
          tourPopover.setNextLabel(nextLabel);
          step.onRender(tourPopover);
          tourPopover.focusNextButton();
        },
      },
    };
  }
}
