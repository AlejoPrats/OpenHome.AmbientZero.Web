import { Provider } from '@angular/core';
import { provideEchartsCore } from 'ngx-echarts';

export function provideEcharts(): Provider {
  return provideEchartsCore({ echarts: () => import('./echarts.config') });
}
