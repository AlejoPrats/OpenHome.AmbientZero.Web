import { HttpContext, httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { TuiButton } from '@taiga-ui/core';

import { SkipLoading } from 'app/core/interceptors/loading.interceptor';
import { DemoBackend } from './demo-backend';
import { DemoControlPanelComponent } from './demo-control-panel.component';

interface VersionFile {
  version: string;
}

@Component({
  selector: 'app-demo-banner',
  imports: [TranslocoDirective, TuiButton, DemoControlPanelComponent],
  templateUrl: './demo-banner.component.html',
  styleUrl: './demo-banner.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoBannerComponent {
  private readonly backend = inject(DemoBackend);

  protected readonly versionFile = httpResource<VersionFile>(() => ({
    url: 'version.json',
    context: new HttpContext().set(SkipLoading, true),
  }));

  protected reset(): void {
    this.backend.reset();
    location.reload();
  }
}
