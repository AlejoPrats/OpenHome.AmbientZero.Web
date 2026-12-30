import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SensorRenameModalComponent } from './sensor-rename-modal.component';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { NameUpdateRequest } from 'app/shared/models/name-update-request';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('SensorRenameModalComponent', () => {
  let component: SensorRenameModalComponent;
  let fixture: ComponentFixture<SensorRenameModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: {
            data: {
              deviceId: 'f0fefc86-79c3-466f-a319-5fc6b0a5e711',
              virtualName: 'Sensor 1'
            },
            $implicit: { next: () => undefined, complete: () => undefined }
          }
        }],
      imports: [SensorRenameModalComponent, getTranslationModuleMock()],
    }).compileComponents();

    fixture = TestBed.createComponent(SensorRenameModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
