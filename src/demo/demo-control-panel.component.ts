import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoDirective } from '@jsverse/transloco';
import { TuiButton, TuiDialog } from '@taiga-ui/core';
import { TuiSegmented, TuiSwitch } from '@taiga-ui/kit';

import { ProtectionLevel } from 'mock-api/api-mocks';
import { DEMO_FAILING_REQUESTS, DemoBackend, DemoScenario } from './demo-backend';

@Component({
  selector: 'app-demo-control-panel',
  imports: [FormsModule, TranslocoDirective, TuiButton, TuiDialog, TuiSegmented, TuiSwitch],
  templateUrl: './demo-control-panel.component.html',
  styleUrl: './demo-control-panel.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoControlPanelComponent {
  private readonly backend = inject(DemoBackend);

  protected readonly failureOptions = DEMO_FAILING_REQUESTS;
  protected readonly protectionOptions = [
    { value: ProtectionLevel.Open, label: 'demo-control-protection-open' },
    { value: ProtectionLevel.Settings, label: 'demo-control-protection-settings' },
    { value: ProtectionLevel.All, label: 'demo-control-protection-all' },
  ];
  protected readonly open = signal(false);
  protected readonly draft = signal<DemoScenario | null>(null);

  protected openPanel(): void {
    this.draft.set(this.backend.scenario());
    this.open.set(true);
  }

  protected change<K extends keyof DemoScenario>(key: K, value: DemoScenario[K]): void {
    this.draft.update((scenario) => scenario && { ...scenario, [key]: value });
  }

  protected toggleFailure(request: string, failing: boolean): void {
    const failingRequests = this.draft()?.failingRequests ?? [];
    this.change(
      'failingRequests',
      this.failureOptions
        .map((option) => option.request)
        .filter((option) => (option === request ? failing : failingRequests.includes(option))),
    );
  }

  protected protectionIndex(scenario: DemoScenario): number {
    return this.protectionOptions.findIndex(({ value }) => value === scenario.protectionLevel);
  }

  protected setProtection(index: number): void {
    this.change('protectionLevel', this.protectionOptions[index].value);
  }

  protected restartOnboarding(): void {
    this.backend.restartOnboarding();
    location.reload();
  }

  protected skipOnboarding(): void {
    this.backend.skipOnboarding();
    location.reload();
  }

  protected apply(scenario: DemoScenario): void {
    this.backend.applyScenario(scenario);
    location.reload();
  }
}
