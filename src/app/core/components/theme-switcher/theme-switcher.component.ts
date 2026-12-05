import { Component, computed, inject } from '@angular/core';
import { TuiSegmented } from '@taiga-ui/kit';
import { TuiIcon } from '@taiga-ui/core';
import { ThemeOption } from './theme-option';
import { ThemeService } from 'app/core/services/theme.service';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-theme-switcher',
  imports: [TuiSegmented, TuiIcon, TranslocoModule],
  providers: [
    provideTranslocoScope({ scope: 'components/theme-switcher', alias: 'themeSwitcher' }),
  ],
  templateUrl: './theme-switcher.component.html',
  styleUrl: './theme-switcher.component.less',
})
export class ThemeSwitcherComponent {
  readonly theme = inject(ThemeService);
  protected readonly options: readonly ThemeOption[] = [
    { value: 'light', label: 'themeSwitcher.light', icon: '@tui.sun' },
    { value: 'auto', label: 'themeSwitcher.auto', icon: '@tui.monitor' },
    { value: 'dark', label: 'themeSwitcher.dark', icon: '@tui.moon' },
  ];

  protected readonly activeIndex = computed(() =>
    this.options.findIndex((option) => option.value === this.theme.mode()),
  );

  protected onSelect(index: number): void {
    this.theme.set(this.options[index].value);
  }
}
