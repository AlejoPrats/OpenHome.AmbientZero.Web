import { TourTarget } from 'app/core/components/onboarding/models/tour-target';
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { NgxEchartsModule } from 'ngx-echarts';
import { ThemeService } from '../../../core/services/theme.service';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ECBasicOption } from 'echarts/types/dist/shared';
import { ChartResponse } from '../../../shared/interfaces/chart-response';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TuiDropdownSheet } from '@taiga-ui/addon-mobile';
import { TuiDay } from '@taiga-ui/cdk';
import { TuiInputDate } from '@taiga-ui/kit';
import { TuiButton } from '@taiga-ui/core';
import { AmbientTemperatureService } from '../../../shared/services/ambient-temperature.service';
import { buildTemperatureChartOption } from './mapper/temperature-chart.mapper';
import { EMPTY_ECHARTS_OPTION } from './constants/empty-echarts-option.constant';
import { BreadcrumbService } from '../../../core/services/breadcrumb.service';
import { AdditionalPageInformationService } from '../../../core/services/additional-page-information.service';
import { provideTranslocoScope, TranslocoModule } from '@jsverse/transloco';
import { TourTargetDirective } from 'app/core/components/onboarding/directives/tour-target.directive';

@Component({
  selector: 'app-temperature-chart',
  imports: [
    ReactiveFormsModule,
    TuiDropdownSheet,
    TuiInputDate,
    FormsModule,
    TuiButton,
    NgxEchartsModule,
    TranslocoModule,
    TourTargetDirective,
  ],
  providers: [
    provideTranslocoScope({ scope: 'pages/temperature-chart', alias: 'temperature-chart' }),
  ],
  templateUrl: './temperature-chart.component.html',
  styleUrl: './temperature-chart.component.less',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemperatureChartComponent implements OnInit {
  protected readonly TourTarget = TourTarget;
  readonly theme = inject(ThemeService);
  private readonly route = inject(ActivatedRoute);
  protected readonly additionalPageInformationService = inject(AdditionalPageInformationService);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly ambientTemperatureService = inject(AmbientTemperatureService);
  readonly options = signal<ECBasicOption>(EMPTY_ECHARTS_OPTION);
  protected displayDate = TuiDay.currentLocal();

  constructor() {
    this.route.data.pipe(takeUntilDestroyed()).subscribe(({ temperatureReadings }) => {
      const chartResponse = temperatureReadings as ChartResponse;
      this.options.set(buildTemperatureChartOption(chartResponse));
    });
  }

  ngOnInit() {
    this.additionalPageInformationService.clearAdditionalInformation();
    this.breadcrumbService.clearBreadcrumbs();
    this.breadcrumbService.addBreadcrumb('siteLayout.temperature-chart');
  }

  protected nextDay() {
    this.displayDate = this.displayDate.append({ day: 1 });
    this.updateChartData();
  }

  protected previousDay() {
    this.displayDate = this.displayDate.append({ day: -1 });
    this.updateChartData();
  }

  protected selectedDate() {
    this.updateChartData();
  }

  protected today() {
    this.displayDate = TuiDay.currentLocal();
    this.updateChartData();
  }

  private updateChartData() {
    this.ambientTemperatureService.getDailyTemperatures(this.displayDate).subscribe({
      next: (temperatureReadings) => {
        const chartResponse = temperatureReadings as ChartResponse;
        this.options.set(buildTemperatureChartOption(chartResponse));
      },
    });
  }
}
