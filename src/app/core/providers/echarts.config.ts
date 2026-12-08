import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, LegendScrollComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

use([LineChart, GridComponent, LegendScrollComponent, TooltipComponent, CanvasRenderer]);

export { init } from 'echarts/core';
