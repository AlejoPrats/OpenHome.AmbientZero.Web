import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { TuiButton } from '@taiga-ui/core';

import { DemoBackend } from './demo-backend';
import { DemoControlPanelComponent } from './demo-control-panel.component';
import { DemoService } from './demo.service';

@Component({
  selector: 'app-demo-banner',
  imports: [TranslocoDirective, TuiButton, DemoControlPanelComponent],
  templateUrl: './demo-banner.component.html',
  styleUrl: './demo-banner.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoBannerComponent {
  private readonly backend = inject(DemoBackend);

  protected readonly version = toSignal(inject(DemoService).getVersion());

  protected reset(): void {
    this.backend.reset();
    location.reload();
  }
}
