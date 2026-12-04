import { Injectable, signal } from '@angular/core';

export interface AdditionalPageInformation {
  labelKey: string;
  params: Record<string, string>;
}

@Injectable({
  providedIn: 'root',
})
export class AdditionalPageInformationService {
  private additionalInformation = signal<AdditionalPageInformation | null>(null);

  getAdditionalInformation(): AdditionalPageInformation | null {
    return this.additionalInformation();
  }

  clearAdditionalInformation() {
    this.additionalInformation.set(null);
  }

  setAdditionalInformation(labelKey: string, params: Record<string, string> = {}) {
    this.additionalInformation.set({ labelKey, params });
  }
}
