import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { lastValueFrom } from 'rxjs';

import { loadingInterceptor } from 'app/core/interceptors/loading.interceptor';
import { LoadingService } from 'app/core/services/loading.service';
import { DemoService } from './demo.service';

describe('DemoService', () => {
  let service: DemoService;
  let request: TestRequest;
  let version: Promise<string | undefined>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(DemoService);
    version = lastValueFrom(service.getVersion(), { defaultValue: undefined });
    request = TestBed.inject(HttpTestingController).expectOne('version.json');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should read the version from the version file', async () => {
    request.flush({ version: '1.2.3', isRelease: false });

    expect(await version).toBe('1.2.3');
  });

  it('should give no version when the version file is missing', async () => {
    request.flush('', { status: 404, statusText: 'Not Found' });

    expect(await version).toBeUndefined();
  });

  it('should not show the loading indicator while reading the version', () => {
    expect(TestBed.inject(LoadingService).loading()).toBe(false);
  });
});
