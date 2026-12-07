import { SVGRenderer } from 'echarts/renderers';
import { ChartResponse } from 'app/shared/interfaces/chart-response';
import { buildTemperatureChartOption } from '../mapper/temperature-chart.mapper';
import * as echarts from './echarts-core';

describe('echarts core', () => {
  let svg: string;

  beforeEach(() => {
    const chartResponse: ChartResponse = {
      minTemperature: 18,
      maxTemperature: 24,
      measurements: [
        {
          deviceId: '1',
          sensorVirtualName: 'Kitchen',
          color: '#ff0000',
          temperatureReadings: [
            { id: 1, date: new Date('2026-12-07T10:00:00Z'), temperature: 20 },
            { id: 2, date: new Date('2026-12-07T11:00:00Z'), temperature: 22 },
          ],
        },
      ],
    };
    echarts.use(SVGRenderer);
    const chart = echarts.init(null, null, { renderer: 'svg', ssr: true, width: 400, height: 300 });
    chart.setOption(buildTemperatureChartOption(chartResponse));
    svg = chart.renderToSVGString();
  });

  it('should show each sensor in the legend', () => {
    expect(svg).toContain('Kitchen');
  });

  it('should draw the readings as a line', () => {
    expect(svg).toContain('stroke="#ff0000"');
  });

  it('should label the temperature axis', () => {
    expect(svg).toContain('>24<');
  });
});
