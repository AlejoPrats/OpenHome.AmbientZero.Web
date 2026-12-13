import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
  InjectionToken,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TuiButton } from '@taiga-ui/core';

import { DemoBackend } from './demo-backend';

export const DEMO_RELOAD = new InjectionToken<() => void>('DEMO_RELOAD', {
  factory: () => {
    const document = inject(DOCUMENT);
    return () => document.defaultView!.location.assign(document.baseURI);
  },
});

@Component({
  selector: 'app-demo-banner',
  imports: [TranslocoPipe, TuiButton],
  templateUrl: './demo-banner.component.html',
  styleUrl: './demo-banner.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoBannerComponent {
  private readonly backend = inject(DemoBackend);
  private readonly reload = inject(DEMO_RELOAD);

  protected reset(): void {
    this.backend.reset();
    this.reload();
  }
}
