import { isPlatformServer, NgClass } from '@angular/common';
import { Component, computed, inject, input, PLATFORM_ID } from '@angular/core';
import { TuiProgress } from '@taiga-ui/kit';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-password-strength',
  imports: [TuiProgress, NgClass, TranslocoModule],
  providers: [
    provideTranslocoScope({ scope: 'components/password-strength', alias: 'passwordStrength' }),
  ],
  templateUrl: './password-strength.component.html',
  styleUrl: './password-strength.component.less',
})
export class PasswordStrengthComponent {
  private readonly animationDisabled = isPlatformServer(inject(PLATFORM_ID));

  protected readonly colors = [
    'var(--tui-chart-categorical-01)',
    'var(--tui-chart-categorical-21)',
    'lightskyblue',
    '#3682db',
    'var(--tui-background-accent-1)',
  ];

  passwordInput = input.required<string | undefined>();
  minPasswordLength = input.required<number>();
  strengthLabel = computed(() => this.getStrengthLabel(this.score()));
  protected score = computed(() =>
    this.passwordInput() ? this.evaluate(this.passwordInput()!) : -1,
  );

  getStrengthLabel(score: number): 'weak' | 'normal' | 'strong' {
    if (score < 40) return 'weak';
    if (score < 80) return 'normal';
    return 'strong';
  }

  evaluate(pwd: string): number {
    if (pwd.length < 8) return 0;

    let score = 0;

    if (pwd.length >= 8) score += 20;
    if (pwd.length >= 11) score += 35;
    if (pwd.length >= 15) score += 50;
    if (pwd.length > 20) score += 60;

    if (/[a-z]/.test(pwd)) score += 10;
    if (/[A-Z]/.test(pwd)) score += 10;
    if (/\d/.test(pwd)) score += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) score += 10;

    return Math.min(100, score);
  }
}
