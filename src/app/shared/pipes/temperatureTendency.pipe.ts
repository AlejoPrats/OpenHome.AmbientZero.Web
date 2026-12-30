import { Pipe, PipeTransform } from '@angular/core';
import { mapTendency } from '../../shared/mappers/temperature-tendency-mapper';

@Pipe({ name: 'toTemperatureTendency', standalone: true })
export class toTemperatureTendencyPipe implements PipeTransform {
  transform(value: number): string | undefined {
    return mapTendency(value);
  }
}
