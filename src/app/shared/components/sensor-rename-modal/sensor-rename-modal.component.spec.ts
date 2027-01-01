import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TuiNotificationService } from '@taiga-ui/core';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { config, of, throwError } from 'rxjs';
import { Mock, vi } from 'vitest';

import { SensorRenameModalComponent } from './sensor-rename-modal.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { SensorService } from 'app/shared/services/sensor.service';

describe('SensorRenameModalComponent', () => {
  let component: SensorRenameModalComponent;
  let fixture: ComponentFixture<SensorRenameModalComponent>;
  let updateSensorName: Mock<SensorService['updateSensorName']>;
  let completeWith: Mock<(result: NameUpdateRequest) => void>;
  let complete: Mock<() => void>;

  const page = () => fixture.nativeElement as HTMLElement;

  const buttonNamed = (name: string) =>
    Array.from(page().querySelectorAll('button')).find(
      (button) => button.textContent!.trim() === name,
    )!;

  const errorText = () => page().querySelector('#sensor-name-required')!.textContent!.trim();

  const typeName = async (name: string) => {
    const input = page().querySelector<HTMLInputElement>('#new-sensor-name')!;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    updateSensorName = vi.fn(() => of(undefined));
    completeWith = vi.fn();
    complete = vi.fn();

    await TestBed.configureTestingModule({
      imports: [SensorRenameModalComponent, getTranslationModuleMock()],
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: {
            data: new NameUpdateRequest('test-device', 'Sensor 1'),
            completeWith,
            $implicit: { next: vi.fn(), complete },
          },
        },
        { provide: SensorService, useValue: { updateSensorName } },
        { provide: TuiNotificationService, useValue: { open: vi.fn(() => of(undefined)) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SensorRenameModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    name
    ${''}
    ${'   '}
  `('should not allow saving the blank name "$name"', async ({ name }) => {
    await typeName(name);

    expect(buttonNamed('sensor.save').disabled).toBe(true);
    expect(errorText()).toBe('sensor.name-required');
  });

  it('should allow saving once a name is entered', async () => {
    await typeName('Garage');

    expect(buttonNamed('sensor.save').disabled).toBe(false);
    expect(errorText()).toBe('');
  });

  it('should save the name without surrounding spaces and close with it', async () => {
    await typeName('  Garage  ');

    buttonNamed('sensor.save').click();

    expect(updateSensorName).toHaveBeenCalledWith(new NameUpdateRequest('test-device', 'Garage'));
    expect(completeWith).toHaveBeenCalledWith(new NameUpdateRequest('test-device', 'Garage'));
  });

  describe('when the name cannot be saved', () => {
    beforeEach(() => {
      config.onUnhandledError = vi.fn();
      updateSensorName.mockReturnValue(throwError(() => new Error('Request failed')));
    });

    afterEach(() => {
      config.onUnhandledError = null;
    });

    it('should stay open with the entered name', async () => {
      await typeName('Garage');

      buttonNamed('sensor.save').click();
      await vi.waitFor(() => expect(config.onUnhandledError).toHaveBeenCalled());

      expect(updateSensorName).toHaveBeenCalledTimes(1);
      expect(completeWith).not.toHaveBeenCalled();
      expect(complete).not.toHaveBeenCalled();
      expect(page().querySelector<HTMLInputElement>('#new-sensor-name')!.value).toBe('Garage');
    });
  });

  it('should close without saving when cancelled', async () => {
    await typeName('Garage');

    buttonNamed('sensor.cancel').click();

    expect(complete).toHaveBeenCalledTimes(1);
    expect(updateSensorName).not.toHaveBeenCalled();
  });
});
