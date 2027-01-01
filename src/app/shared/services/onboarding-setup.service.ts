import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { catchError, defer, map, Observable, of, shareReplay, tap } from 'rxjs';
import { OnboardingValidationResult } from '../interfaces/onboarding-validation-result';
import { LocalStorageService } from 'app/core/services/local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class OnboardingSetupService {
  private readonly http = inject(HttpClient);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly sensorApiRoot = '/api/Onboarding';
  private readonly serverStatus = defer(() => this.validateOnboarding()).pipe(
    tap((result) => this.storeStatus(result)),
    shareReplay(1),
  );
  private readonly running = signal(false);
  readonly isRunning = this.running.asReadonly();

  setRunning(running: boolean): void {
    this.running.set(running);
  }

  loadOnboardingStatus(): Observable<OnboardingValidationResult> {
    return this.serverStatus.pipe(
      map(() => this.cachedStatus()),
      catchError(() => of(this.cachedStatus())),
    );
  }

  validateOnboarding(): Observable<OnboardingValidationResult> {
    return this.http.get<OnboardingValidationResult>(`${this.sensorApiRoot}/ValidateOnboarding`);
  }

  setLanguage(language: string): Observable<void> {
    const params = new HttpParams().set('language', language);
    const data = this.http.patch<void>(`${this.sensorApiRoot}/SetLanguage`, null, { params });
    return data;
  }

  setTimezone(timezoneId: string): Observable<void> {
    const params = new HttpParams().set('timezone', timezoneId);
    const data = this.http.patch<void>(`${this.sensorApiRoot}/SetTimeZone`, null, { params });
    return data;
  }

  setTemperatureUnit(unitId: string): Observable<void> {
    const params = new HttpParams().set('unitId', unitId);
    const data = this.http.patch<void>(`${this.sensorApiRoot}/SetUnit`, null, { params });
    return data;
  }

  setAdminPassword(password: string): Observable<void> {
    const params = new HttpParams().set('password', password);
    const data = this.http.patch<void>(`${this.sensorApiRoot}/SetAdminPassword`, null, { params });
    return data;
  }

  finishOnboardingSetup(): Observable<void> {
    const data = this.http.patch<void>(`${this.sensorApiRoot}/FinishOnboardingSetup`, null);
    return data;
  }

  finishOnboardingTour(): Observable<void> {
    const data = this.http.patch<void>(`${this.sensorApiRoot}/FinishOnboardingTour`, null);
    return data;
  }

  private storeStatus(result: OnboardingValidationResult): void {
    if (this.localStorageService.getOnboaringSetupStatus() !== result.isSetupPending) {
      this.localStorageService.setOnboardingStep(0);
    }

    this.localStorageService.setOnboardingSetupStatus(result.isSetupPending);
    this.localStorageService.setOnboardingTourStatus(result.isApplicationTourPending);
  }

  private cachedStatus(): OnboardingValidationResult {
    return {
      isSetupPending: this.localStorageService.getOnboaringSetupStatus() ?? false,
      isApplicationTourPending: this.localStorageService.getOnboaringTourStatus() ?? false,
    };
  }
}
