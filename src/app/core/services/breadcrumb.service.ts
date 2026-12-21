import { Injectable, signal } from '@angular/core';

export interface Breadcrumb {
  label: string;
  isTranslated: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class BreadcrumbService {
  private breadcrumbs = signal<Breadcrumb[]>([]);

  getBreadcrumbs(): Breadcrumb[] {
    return this.breadcrumbs();
  }

  clearBreadcrumbs() {
    this.breadcrumbs.set([]);
  }

  addBreadcrumb(labelKey: string) {
    this.breadcrumbs.update((list) => [...list, { label: labelKey, isTranslated: true }]);
  }

  addTextBreadcrumb(label: string) {
    this.breadcrumbs.update((list) => [...list, { label, isTranslated: false }]);
  }

  removeLastBreadcrumb() {
    this.breadcrumbs.update((list) => list.slice(0, -1));
  }
}
