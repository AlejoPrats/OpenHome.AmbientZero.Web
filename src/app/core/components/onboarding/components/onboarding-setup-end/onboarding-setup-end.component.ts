import { Component, inject } from '@angular/core';
import { OnboardingService } from '../../services/onboarding.service';
import { OnboardingSetupService } from 'app/shared/services/onboarding-setup.service';
import { provideTranslocoScope, translate, TranslocoModule } from '@jsverse/transloco';
import { take } from 'rxjs';
import { TuiNotificationService } from '@taiga-ui/core';
import { LocalStorageService } from 'app/core/services/local-storage.service';

@Component({
  selector: 'app-onboarding-setup-end',
  imports: [TranslocoModule],
  providers: [
    provideTranslocoScope({ scope: 'onboarding/onboarding-language-selector', alias: 'language' }),
  ],
  templateUrl: './onboarding-setup-end.component.html',
  styleUrl: './onboarding-setup-end.component.less',
})
export class OnboardingSetupEndComponent {
  private onboardService = inject(OnboardingService);
  private onboardingSetupService = inject(OnboardingSetupService);
  private localStorageService = inject(LocalStorageService);
  private readonly notificationService = inject(TuiNotificationService);

  next() {
    this.onboardingSetupService
      .finishOnboardingSetup()
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.notificationService
            .open(translate('language.setup-completed'), {
              label: translate('language.success'),
              appearance: 'positive',
              block: 'end',
              inline: 'end',
              autoClose: 5000,
            })
            .subscribe();
          this.localStorageService.setOnboardingSetupStatus(false);
          this.onboardService.clearSetupSteps();
          this.onboardService.nextStep();
        },
        error: () => {
          this.notificationService
            .open(translate('language.setup-not-completed'), {
              label: translate('language.error'),
              appearance: 'negative',
              block: 'end',
              inline: 'end',
              autoClose: 5000,
            })
            .subscribe();
        },
      });
  }

  previous() {
    this.onboardService.previousStep();
  }
}
