import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkScanModalComponent } from './network-scan-modal.component';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('NetworkScanModalComponent', () => {
  let component: NetworkScanModalComponent;
  let fixture: ComponentFixture<NetworkScanModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkScanModalComponent, getTranslationModuleMock()],
      providers: [
        {
          provide: POLYMORPHEUS_CONTEXT,
          useValue: {
            data: {
              activeUplinkChannel: 11,
              currentAccessPointChannel: 6,
              recommendedChannel: 8,
              channels: [
                {
                  channel: 1,
                  rawNoise: 180,
                },
                {
                  channel: 2,
                  rawNoise: 2,
                },
                {
                  channel: 3,
                  rawNoise: 56,
                },
                {
                  channel: 4,
                  rawNoise: 28,
                },
                {
                  channel: 5,
                  rawNoise: 30,
                },
                {
                  channel: 6,
                  rawNoise: 117,
                },
                {
                  channel: 7,
                  rawNoise: 0,
                },
                {
                  channel: 8,
                  rawNoise: 0,
                },
              ],
            },
            $implicit: { next: () => undefined, complete: () => undefined },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkScanModalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
