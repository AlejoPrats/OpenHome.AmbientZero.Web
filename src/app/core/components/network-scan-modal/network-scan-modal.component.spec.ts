import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkScanModalComponent } from './network-scan-modal.component';
import { POLYMORPHEUS_CONTEXT } from '@taiga-ui/polymorpheus';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';
import { Mock, vi } from 'vitest';

describe('NetworkScanModalComponent', () => {
  let component: NetworkScanModalComponent;
  let fixture: ComponentFixture<NetworkScanModalComponent>;
  let next: Mock<(channel: number | null) => void>;
  let complete: Mock<() => void>;

  const getPage = () => fixture.nativeElement as HTMLElement;

  const getHeaders = () =>
    Array.from(getPage().querySelectorAll('thead th'), (cell) => cell.textContent!.trim());

  const getChannelLabel = (channel: number) =>
    Array.from(getPage().querySelectorAll<HTMLLabelElement>('tbody label')).find(
      (label) => label.textContent!.trim() === String(channel),
    )!;

  const getChannelRadio = (channel: number) =>
    getChannelLabel(channel).querySelector<HTMLInputElement>('input[type="radio"]')!;

  const getButton = (label: string) =>
    Array.from(getPage().querySelectorAll<HTMLButtonElement>('button')).find(
      (button) => button.textContent!.trim() === label,
    )!;

  beforeEach(async () => {
    next = vi.fn();
    complete = vi.fn();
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
            $implicit: { next, complete },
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

  describe('channel table', () => {
    it('should render the channels in a data table', () => {
      expect(getPage().querySelector('table.data-table tbody tr')).not.toBeNull();
    });

    it.each`
      header
      ${'networkScanModal.channel'}
      ${'networkScanModal.noise'}
    `('should show $header as a column header', ({ header }) => {
      expect(getHeaders()).toContain(header);
    });

    it('should scope both column headers to their column', () => {
      expect(getPage().querySelectorAll('thead th[scope="col"]')).toHaveLength(2);
    });
  });

  describe('selecting a channel', () => {
    it('should disable setting the selected channel until a radio is picked', () => {
      expect(getButton('networkScanModal.set-selected').disabled).toBe(true);
    });

    it('should enable setting the selected channel when its radio is picked', () => {
      getChannelRadio(3).click();
      fixture.detectChanges();

      expect(getChannelRadio(3).checked).toBe(true);
      expect(getButton('networkScanModal.set-selected').disabled).toBe(false);
    });

    it('should select a channel when its label is clicked', () => {
      getChannelLabel(3).click();
      fixture.detectChanges();

      expect(getChannelRadio(3).checked).toBe(true);
    });

    it('should submit the channel whose radio was picked', () => {
      getChannelRadio(3).click();
      fixture.detectChanges();

      getButton('networkScanModal.set-selected').click();

      expect(next).toHaveBeenCalledWith(3);
      expect(complete).toHaveBeenCalled();
    });
  });

  describe('recommended channel', () => {
    it('should announce the recommended channel by name', () => {
      const recommendedMark = getPage().querySelector<HTMLElement>(
        '[role="img"][aria-label="networkScanModal.recommended"]',
      );

      expect(recommendedMark!.closest('tr')!.querySelector('label')!.textContent!.trim()).toBe('8');
    });
  });
});
