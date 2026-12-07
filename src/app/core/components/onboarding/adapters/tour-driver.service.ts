import { inject, Injectable } from '@angular/core';
import type { Driver, DriveStep } from 'driver.js';
import { DRIVER_LOADER } from './driver-loader.token';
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
  onDestroyed: () => void;
}

@Injectable({ providedIn: 'root' })
export class TourDriverService {
  private readonly loadDriver = inject(DRIVER_LOADER);
  private readonly localstorageService = inject(LocalStorageService);
  private driver?: Driver;
  private startRequest = 0;

  async start(options: TourDriverOptions, stepIndex: number): Promise<void> {
    const request = ++this.startRequest;
    const createDriver = await this.loadDriver();
    if (request !== this.startRequest) return;

    const channel = new BroadcastChannel(BROADCAST_CHANNEL.TOUR_FINISH_CHANNEL);
    this.driver = createDriver({
      animate: true,
      allowClose: false,
      nextBtnText: '→',
      prevBtnText: '←',
      onDoneClick: () => {
        channel.postMessage('finished');
        channel.close();
      },
      onHighlighted: () => this.driver?.refresh(),
      onDestroyed: options.onDestroyed,
      steps: options.steps.map((step) => this.toDriveStep(step)),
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
    this.startRequest++;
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

  private toDriveStep(step: TourDriverStep): DriveStep {
    return {
      element: step.element,
      disableActiveInteraction: !step.canInteract,
      onHighlightStarted: () => this.setKeyboardControl(step.keyboardControl),
      popover: {
        title: step.title,
        description: step.description,
        side: step.side,
        onPopoverRender: (popover, { driver }) => {
          const tourPopover = new TourPopover(popover, driver.isLastStep());
          step.onRender(tourPopover);
          tourPopover.focusNextButton();
        },
      },
    };
  }
}
