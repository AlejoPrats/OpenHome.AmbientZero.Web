import { TestBed } from '@angular/core/testing';

import { BreadcrumbService } from './breadcrumb.service';

describe('BreadcrumbService', () => {
  let service: BreadcrumbService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BreadcrumbService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should tell translated breadcrumbs from plain text ones', () => {
    service.addBreadcrumb('siteLayout.sensors');
    service.addTextBreadcrumb('Test Sensor 1');

    expect(service.getBreadcrumbs()).toEqual([
      { label: 'siteLayout.sensors', isTranslated: true },
      { label: 'Test Sensor 1', isTranslated: false },
    ]);
  });
});
