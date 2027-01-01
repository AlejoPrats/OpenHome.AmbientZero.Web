import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, EMPTY, map, Observable } from 'rxjs';

import { SkipLoading } from 'app/core/interceptors/loading.interceptor';

interface VersionFile {
  version: string;
}

@Injectable({ providedIn: 'root' })
export class DemoService {
  private readonly http = inject(HttpClient);

  getVersion(): Observable<string> {
    return this.http
      .get<VersionFile>('version.json', { context: new HttpContext().set(SkipLoading, true) })
      .pipe(
        map(({ version }) => version),
        catchError(() => EMPTY),
      );
  }
}
