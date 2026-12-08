import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class OnboardingStateService {
  private readonly running = signal(false);
  readonly isRunning = this.running.asReadonly();

  setRunning(running: boolean): void {
    this.running.set(running);
  }
}
