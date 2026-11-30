import { Component, computed, input, OnInit, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TuiDropdownMobile } from '@taiga-ui/addon-mobile';
import { TuiButton, TuiDropdown, TuiIcon, TuiInput, TuiTextfieldComponent } from '@taiga-ui/core';
import { TuiComboBox, TuiDataListWrapper, TuiCopyDirective, TuiPassword } from '@taiga-ui/kit';
import { SecuritySettingsResponse } from 'app/shared/interfaces/security-settings-response';
import { provideTranslocoScope, translateSignal, TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-security-settings',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TuiButton,
    TuiInput,
    TuiTextfieldComponent,
    TuiDataListWrapper,
    TuiDropdown,
    TuiDropdownMobile,
    TuiComboBox,
    TuiCopyDirective,
    TuiPassword,
    TuiIcon,
    TranslocoModule,
  ],
  providers: [provideTranslocoScope('pages/security-settings')],
  templateUrl: './security-settings.component.html',
  styleUrl: './security-settings.component.less',
})
export class SecuritySettingsComponent implements OnInit {
  protected data = input.required<SecuritySettingsResponse>();
  protected readonly securityOptions = [0, 1, 2];
  protected readonly selectedSecurity = signal<number | null>(null);
  private readonly openName = translateSignal('open');
  private readonly settingsName = translateSignal('settings');
  private readonly allName = translateSignal('all');
  protected readonly securityName = computed(() => {
    const names = [this.openName(), this.settingsName(), this.allName()];
    return (security: number) => names[security];
  });

  ngOnInit() {
    this.selectedSecurity.set(this.data().applicationSecurity);
  }
}
