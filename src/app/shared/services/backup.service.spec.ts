import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { BackupService } from './backup.service';

describe('BackupService', () => {
  let service: BackupService;
  let httpTesting: HttpTestingController;
  let file: File;
  let backup: Blob;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BackupService);
    httpTesting = TestBed.inject(HttpTestingController);
    file = new File(['select 1;'], 'backup.sql');
    backup = new Blob(['select 1;']);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should upload the import file as "file"', async () => {
    const response = firstValueFrom(service.uploadImportFile(file));

    const request = httpTesting.expectOne({ method: 'POST', url: '/api/Backup/UploadBackupFile' });
    expect((request.request.body as FormData).get('file')).toBe(file);
    request.flush(null);

    expect(await response).toBeNull();
  });

  it('should start importing the uploaded backup', async () => {
    const response = firstValueFrom(service.importBackup());

    httpTesting.expectOne({ method: 'GET', url: '/api/Backup/ImportBackup' }).flush(null);

    expect(await response).toBeNull();
  });

  it('should start generating a backup', async () => {
    const response = firstValueFrom(service.generateBackup());

    httpTesting.expectOne({ method: 'GET', url: '/api/Backup/GenerateBackup' }).flush(null);

    expect(await response).toBeNull();
  });

  it('should download the backup as a blob', async () => {
    const response = firstValueFrom(service.downloadBackup());

    const request = httpTesting.expectOne({ method: 'GET', url: '/api/Backup/DownloadBackup' });
    expect(request.request.responseType).toBe('blob');
    request.flush(backup);

    expect((await response).body).toBe(backup);
  });
});
