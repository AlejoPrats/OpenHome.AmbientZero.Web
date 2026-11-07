import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, map, Observable, of, switchMap, takeWhile, tap, timer } from 'rxjs';
import { ProgressResult } from 'app/shared/interfaces/progress-result';
import { LoadingService } from '../services/loading.service';
import { CounterService } from '../services/counter.service';

export const MAX_PROGRESS_FAILURES = 3;

@Injectable({
  providedIn: 'root',
})
export class LoadingProgressManager {
  private http = inject(HttpClient);
  private loadingService = inject(LoadingService);
  private counterService = inject(CounterService);

  private _progress = signal<ProgressResult | undefined>(undefined);
  private _progressMessages = signal<string[][] | undefined>(undefined);
  private _failed = signal(false);

  public progress = this._progress.asReadonly();
  public progressMessages = this._progressMessages.asReadonly();
  public failed = this._failed.asReadonly();

  public pipeline = toSignal(
    toObservable(this.loadingService.longLoading).pipe(
      switchMap((isLongLoading) => {
        if (isLongLoading) {
          this.counterService.start();
          let failures = 0;

          return timer(7000, 10000).pipe(
            switchMap(() => this.fetchProgress()),
            tap((responseFromServer) => {
              if (!responseFromServer) {
                failures++;
                if (failures >= MAX_PROGRESS_FAILURES) {
                  this._failed.set(true);
                  this.counterService.stop();
                }
                return;
              }

              failures = 0;
              this._progress.set(responseFromServer);
              this._progressMessages.set(responseFromServer.Message);

              if (responseFromServer.Percentage === 100) {
                this.counterService.stop();
              }
            }),
            takeWhile(
              (responseFromServer) =>
                !this._failed() && (responseFromServer?.Percentage ?? 0) < 100,
              true,
            ),
          );
        }

        this.counterService.stop();
        this._progress.set(undefined);
        this._progressMessages.set(undefined);
        this._failed.set(false);
        return EMPTY;
      }),
    ),
    { initialValue: null },
  );

  private fetchProgress(): Observable<ProgressResult | null> {
    return this.http.get<ProgressResult>(`/api/system/GetProgress?t=${Date.now()}`).pipe(
      map((responseFromServer) =>
        typeof responseFromServer?.Percentage === 'number' ? responseFromServer : null,
      ),
      catchError((error) => {
        console.error('Progress fetch failed:', error);
        return of(null);
      }),
    );
  }
}
