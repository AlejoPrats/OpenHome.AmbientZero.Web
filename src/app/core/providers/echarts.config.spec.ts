import { use } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import { init } from './echarts.config';

describe('echarts config', () => {
  let svg: string;

  beforeEach(() => {
    use(SVGRenderer);
    const chart = init(null, null, { renderer: 'svg', ssr: true, width: 400, height: 300 });
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['Kitchen'], type: 'scroll', bottom: 0 },
      xAxis: { type: 'time' },
      yAxis: { type: 'value', min: 18, max: 24 },
      grid: { containLabel: true },
      series: [
        {
          name: 'Kitchen',
          type: 'line',
          color: '#ff0000',
          data: [
            ['2026-12-07T10:00:00Z', 20],
            ['2026-12-07T11:00:00Z', 22],
          ],
        },
      ],
    });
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
