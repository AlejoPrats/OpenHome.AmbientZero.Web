import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Mock, vi } from 'vitest';

import { VersionResponse } from 'app/shared/interfaces/version-response';
import { VersionService } from 'app/shared/services/version.service';
import { GeneralSettingsComponent } from './general-settings.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { provideTaiga, TuiNotificationService } from '@taiga-ui/core';

describe('GeneralSettingsComponent', () => {
  let component: GeneralSettingsComponent;
  let fixture: ComponentFixture<GeneralSettingsComponent>;
  let updateModule: Mock<() => ReturnType<VersionService['updateModule']>>;
  let notify: Mock<() => ReturnType<TuiNotificationService['open']>>;

  const getPage = () => fixture.nativeElement as HTMLElement;

  const getVersionHeaders = () =>
    Array.from(getPage().querySelectorAll('thead th'), (cell) => cell.textContent!.trim());

  const getVersionRows = () =>
    Array.from(getPage().querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('td'), (cell) => cell.textContent!.trim()),
    );

  const getUpdateButton = (label: string) =>
    Array.from(getPage().querySelectorAll<HTMLButtonElement>('tbody button')).find(
      (button) => button.textContent!.trim() === label,
    )!;

  const renderComponent = async (versions: VersionResponse[]) => {
    TestBed.overrideProvider(VersionService, {
      useValue: { getVersions: vi.fn(() => of(versions)), updateModule },
    });
    fixture = TestBed.createComponent(GeneralSettingsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', {
      checkForUpdatesEnabled: true,
      automaticUpdatesEnabled: false,
      maxBatteryValue: 100,
      minBatteryValue: 0,
    });
    await fixture.whenStable();
  };

  const version = (localVersion: string, remoteVersion: string): VersionResponse => ({
    id: 'test-module-1',
    name: 'Test Module 1',
    localVersion,
    remoteVersion,
    lastUpdated: new Date('2026-01-01T00:00:00Z'),
  });

  beforeEach(async () => {
    updateModule = vi.fn(() => of(undefined));
    notify = vi.fn(() => of(undefined));
    await TestBed.configureTestingModule({
      imports: [
        GeneralSettingsComponent,
        getTranslationModuleMock({
          generalSettings: {
            'update-module': 'Update {{name}}',
          },
        }),
      ],
      providers: [
        provideTaiga(),
        { provide: TuiNotificationService, useValue: { open: notify } },
        { provide: VersionService, useValue: { getVersions: vi.fn(() => of([])) } },
      ],
    }).compileComponents();
  });

  it('should create', async () => {
    await renderComponent([]);

    expect(component).toBeTruthy();
  });

  describe('versions table', () => {
    it.each`
      header
      ${'generalSettings.module-name'}
      ${'generalSettings.local-version'}
      ${'generalSettings.remote-version'}
      ${'generalSettings.last-updated'}
    `('should show $header as a column header', async ({ header }) => {
      await renderComponent([version('1.0.0', '1.0.0')]);

      expect(getVersionHeaders()).toContain(header);
    });

    it('should render each module as a table row', async () => {
      await renderComponent([version('1.0.0', '1.0.0')]);

      expect(getVersionRows()).toEqual([['Test Module 1', '1.0.0', '1.0.0', expect.any(String)]]);
    });
  });

  describe('update column', () => {
    it.each`
      localVersion | remoteVersion | action
      ${'1.9.0'}   | ${'1.10.0'}   | ${'show'}
      ${'1.0.0'}   | ${'1.0.1'}    | ${'show'}
      ${'1.10.0'}  | ${'1.9.0'}    | ${'hide'}
      ${'2.0.0'}   | ${'2.0.0'}    | ${'hide'}
    `(
      'should $action it when $localVersion is installed and $remoteVersion is available',
      async ({ localVersion, remoteVersion, action }) => {
        await renderComponent([version(localVersion, remoteVersion)]);

        expect(getVersionHeaders().includes('generalSettings.update')).toBe(action === 'show');
      },
    );

    it('should name the update button after its module', async () => {
      await renderComponent([version('1.0.0', '1.1.0')]);

      expect(getUpdateButton('Update Test Module 1')).toBeTruthy();
    });

    it('should update the module that its update button belongs to', async () => {
      await renderComponent([version('1.0.0', '1.1.0')]);

      getUpdateButton('Update Test Module 1').click();

      expect(updateModule).toHaveBeenCalledWith(
        expect.objectContaining({ moduleId: 'test-module-1', isForcedUpdate: false }),
      );
      expect(notify).toHaveBeenCalledWith('generalSettings.module-updated', expect.anything());
    });
  });
});
