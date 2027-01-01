import { TemperatureTendency } from '../enums/temperature-tendency.enum';

export function mapTendency(name: TemperatureTendency): string {
  const tendencyMap: Record<TemperatureTendency, string> = {
    [TemperatureTendency.Descending]: 'descending',
    [TemperatureTendency.NoData]: 'no-data',
    [TemperatureTendency.Rising]: 'rising',
    [TemperatureTendency.Stable]: 'stable',
  };

  return tendencyMap[name];
}
