import { HttpClient, HttpContext } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { TuiButton } from '@taiga-ui/core';
import { catchError, EMPTY, map } from 'rxjs';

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
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoBannerComponent {
  private readonly backend = inject(DemoBackend);

  protected readonly version = toSignal(
    inject(HttpClient)
      .get<VersionFile>('version.json', { context: new HttpContext().set(SkipLoading, true) })
      .pipe(
        map(({ version }) => version),
        catchError(() => EMPTY),
      ),
  );

  protected reset(): void {
    this.backend.reset();
    location.reload();
  }
}
