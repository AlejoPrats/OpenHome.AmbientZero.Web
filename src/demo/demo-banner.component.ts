import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { TuiButton } from '@taiga-ui/core';

import { DemoBackend } from './demo-backend';

@Component({
  selector: 'app-demo-banner',
  imports: [TranslocoDirective, TuiButton],
  templateUrl: './demo-banner.component.html',
  styleUrl: './demo-banner.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoBannerComponent {
  private readonly backend = inject(DemoBackend);

  protected reset(): void {
    this.backend.reset();
    location.reload();
  }
}
