import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, LegendScrollComponent, TooltipComponent } from 'echarts/components';
import { LegacyGridContainLabel } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';

use([
  LineChart,
  GridComponent,
  LegendScrollComponent,
  TooltipComponent,
  LegacyGridContainLabel,
  CanvasRenderer,
]);

export { init } from 'echarts/core';
