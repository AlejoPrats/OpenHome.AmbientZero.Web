import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { Component, input, OnInit, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TuiDropdownMobile } from '@taiga-ui/addon-mobile';
import { TuiButton, TuiDropdown, TuiIcon, TuiInput, TuiTextfieldComponent } from '@taiga-ui/core';
import { TuiComboBox, TuiDataListWrapper, TuiCopyDirective, TuiPassword } from '@taiga-ui/kit';
import { SecuritySettingsResponse } from 'app/shared/interfaces/security-settings-response';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';
import { TourTargetDirective } from 'app/core/components/onboarding/directives/tour-target.directive';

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
    TourTargetDirective,
  ],
  providers: [provideTranslocoScope('pages/security-settings')],
  templateUrl: './security-settings.component.html',
  styleUrl: './security-settings.component.less',
})
export class SecuritySettingsComponent implements OnInit {
  protected readonly TourTarget = TourTarget;
  protected data = input.required<SecuritySettingsResponse>();
  protected ApSecurityList = ['open', 'settings', 'all'];
  protected selectedSecurity = signal<string>('');

  ngOnInit() {
    this.selectedSecurity.set(this.ApSecurityList[this.data().applicationSecurity]);
  }
}
