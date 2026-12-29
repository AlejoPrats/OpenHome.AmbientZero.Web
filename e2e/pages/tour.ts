import { Locator, Page } from '@playwright/test';
import { TourTarget, tourTargetSelector } from 'app/core/components/onboarding/models/tour-target';

export class Tour {
  readonly popover: Locator;
  readonly title: Locator;
  readonly description: Locator;
  readonly nextButton: Locator;
  readonly backButton: Locator;
  readonly finishButton: Locator;
  readonly skipButton: Locator;
  readonly skipConfirmation: Locator;

  constructor(private readonly page: Page) {
    this.popover = page.locator('.driver-popover');
    this.title = this.popover.locator('.driver-popover-title');
    this.description = this.popover.locator('.driver-popover-description');
    this.nextButton = this.popover.getByRole('button', { name: 'Next' });
    this.backButton = this.popover.getByRole('button', { name: 'Back' });
    this.finishButton = this.popover.getByRole('button', { name: 'Finish' });
    this.skipButton = this.popover.getByRole('button', { name: 'Skip Tour' });
    this.skipConfirmation = page.getByRole('dialog').filter({ hasText: 'Skip Tour?' });
  }

  element(target: TourTarget): Locator {
    return this.page.locator(tourTargetSelector(target));
  }

  async skip(answer: 'Yes' | 'No'): Promise<void> {
    await this.skipButton.click();
    await this.skipConfirmation.getByRole('button', { name: answer }).click();
  }
}
