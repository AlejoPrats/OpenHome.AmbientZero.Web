import { Component, EventEmitter, input, Output, signal } from '@angular/core';
import { TuiIcon, TuiHintDirective, TuiHint } from '@taiga-ui/core';
import { TuiTabs } from '@taiga-ui/kit';
import { NabVarItem } from './nab-var-item';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-nav-bar',
  imports: [TuiIcon, TuiHint, TuiHintDirective, TuiTabs, TranslocoModule],
  providers: [provideTranslocoScope({ scope: 'components/nav-bar', alias: 'navBar' })],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.less',
})
export class NavBarComponent {
  @Output() readonly activeItemIndexChange = new EventEmitter<number>();

  readonly tabs = input.required<NabVarItem[]>();
  protected index = signal(0);

  setActive(i: number) {
    this.index.set(i);
    this.activeItemIndexChange.emit(i);
  }

  protected blockDisabledTab(event: Event, tab: NabVarItem) {
    if (!tab.enabled) {
      event.stopPropagation();
    }
  }
}
