import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { Component, computed, inject, signal, ViewEncapsulation, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TuiTabBar } from '@taiga-ui/addon-mobile';
import { GeneralSettingsComponent } from './components/general-settings/general-settings.component';
import { NetworkSettingsComponent } from './components/network-settings/network-settings.component';
import { SecuritySettingsComponent } from './components/security-settings/security-settings.component';
import { DashboardSettingsComponent } from './components/dashboard-settings/dashboard-settings.component';
import { UserSettingsComponent } from './components/user-settings/user-settings.component';
import { CommonModule } from '@angular/common';
import { TuiHint } from '@taiga-ui/core';
import { NavBarComponent } from '../../../shared/components/nav-bar/nav-bar.component';
import { NabVarItem } from '../../../shared/components/nav-bar/nab-var-item';
import { toSignal } from '@angular/core/rxjs-interop';
import { AdvancedSettingsResponse } from '../../../shared/interfaces/advanced-settings-response';
import { map } from 'rxjs';
import { BreadcrumbService } from '../../../core/services/breadcrumb.service';
import { AdditionalPageInformationService } from '../../../core/services/additional-page-information.service';
import { ScrollIndicatorComponent } from '../../../shared/components/scroll-indicator/scroll-indicator.component';
import { SystemInformationComponent } from './components/system-information/system-information.component';
import { DeviceStatusResult } from 'app/shared/interfaces/device-status-result';

@Component({
  selector: 'app-advanced-settings',
  imports: [CommonModule, TuiTabBar, TuiHint, NavBarComponent, ScrollIndicatorComponent],
  templateUrl: './advanced-settings.component.html',
  styleUrl: './advanced-settings.component.less',
  encapsulation: ViewEncapsulation.None,
})
export class AdvancedSettingsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly breadcrumbService = inject(BreadcrumbService);
  protected readonly additionalPageInformationService = inject(AdditionalPageInformationService);
  index = signal(0);

  protected readonly advancedSettings = toSignal(
    this.route.data.pipe(
      map(({ advancedSettings }) => advancedSettings as AdvancedSettingsResponse),
    ),
    { initialValue: null },
  );
  protected readonly systemStatus = toSignal(
    this.route.data.pipe(map(({ systemStatus }) => systemStatus as DeviceStatusResult | null)),
    { initialValue: null },
  );

  ngOnInit() {
    this.breadcrumbService.clearBreadcrumbs();
    this.breadcrumbService.addBreadcrumb('siteLayout.advanced-settings');
    this.breadcrumbService.addBreadcrumb('siteLayout.general');
    this.additionalPageInformationService.clearAdditionalInformation();
  }

  readonly tabs: NabVarItem[] = [
    {
      id: 0,
      selectorId: 'advanced-settings-general-tab',
      tourTarget: TourTarget.AdvancedSettingsGeneralTab,
      label: 'navBar.general',
      icon: '@tui.cog',
      enabled: true,
    },
    {
      id: 1,
      selectorId: 'advanced-settings-network-tab',
      tourTarget: TourTarget.AdvancedSettingsNetworkTab,
      label: 'navBar.network',
      icon: '@tui.router',
      enabled: true,
    },
    {
      id: 2,
      selectorId: 'advanced-settings-security-tab',
      tourTarget: TourTarget.AdvancedSettingsSecurityTab,
      label: 'navBar.security',
      icon: '@tui.shield',
      enabled: true,
    },
    {
      id: 3,
      selectorId: 'advanced-settings-users-tab',
      tourTarget: TourTarget.AdvancedSettingsUsersTab,
      label: 'navBar.users',
      icon: '@tui.user',
      enabled: false,
      hint: 'navBar.coming-soon',
    },
    {
      id: 4,
      selectorId: 'advanced-settings-dashboard-tab',
      tourTarget: TourTarget.AdvancedSettingsDashboardTab,
      label: 'navBar.dashboard',
      icon: '@tui.layout-dashboard',
      enabled: false,
      hint: 'navBar.coming-soon',
    },
    {
      id: 5,
      selectorId: 'advanced-settings-system-tab',
      tourTarget: TourTarget.AdvancedSettingsSystemTab,
      label: 'navBar.system',
      icon: '@tui.monitor-cog',
      enabled: true,
    },
  ];

  readonly components = [
    GeneralSettingsComponent,
    NetworkSettingsComponent,
    SecuritySettingsComponent,
    UserSettingsComponent,
    DashboardSettingsComponent,
    SystemInformationComponent,
  ];

  currentInputs = computed(() => {
    switch (this.index()) {
      case 0:
        return { data: this.advancedSettings()?.generalSettings };
      case 1:
        return { data: this.advancedSettings()?.accessPointSettings };
      case 2:
        return { data: this.advancedSettings()?.applicationSecurity };
      case 3:
        return { data: this.advancedSettings()?.generalSettings };
      case 4:
        return { data: this.advancedSettings()?.generalSettings };
      case 5:
        return { data: this.systemStatus() };
      default:
        return {};
    }
  });

  currentBreadcrumb() {
    this.breadcrumbService.removeLastBreadcrumb();
    let newBreadcrumb;
    switch (this.index()) {
      case 0:
        newBreadcrumb = 'siteLayout.general';
        break;
      case 1:
        newBreadcrumb = 'siteLayout.access-point-settings';
        break;
      case 2:
        newBreadcrumb = 'siteLayout.application-security';
        break;
      case 3:
        newBreadcrumb = 'siteLayout.users-management';
        break;
      case 4:
        newBreadcrumb = 'siteLayout.dashboard-settings';
        break;
      case 5:
        newBreadcrumb = 'siteLayout.system-information';
        break;
      default:
        newBreadcrumb = 'siteLayout.general';
    }
    this.breadcrumbService.addBreadcrumb(newBreadcrumb);
  }

  currentComponent = computed(() => this.components[this.index()]);

  onTabChange(i: number) {
    this.index.set(i);
    this.currentBreadcrumb();
  }
}
