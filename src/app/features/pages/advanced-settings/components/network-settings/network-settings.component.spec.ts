import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';

import { NetworkSettingsComponent } from './network-settings.component';
import { AdvancedSettingsService } from 'app/shared/services/advanced-settings.service';
import { NotificationService } from 'app/core/services/notification-service.service';
import { AccessPointSettingsResponse } from 'app/shared/interfaces/access-point-settings-response';

describe('NetworkSettingsComponent', () => {
  let component: NetworkSettingsComponent;
  let fixture: ComponentFixture<NetworkSettingsComponent>;
  let updateNetowrkSettings: ReturnType<typeof vi.fn>;

  const english = {
    channel: 'Channel',
    'wifi-channel': 'Wi-Fi Channel',
    'channel-error': 'Enter a channel between {{min}} and {{max}}',
    country: 'Country',
    'country-code': 'Country Code',
  };

  const spanish = {
    channel: 'Canal',
    'wifi-channel': 'Canal Wi-Fi',
    'channel-error': 'Introduzca un canal entre {{min}} y {{max}}',
    country: 'País',
    'country-code': 'Código de país',
  };

  const createComponent = async (data: AccessPointSettingsResponse) => {
    fixture = TestBed.createComponent(NetworkSettingsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', data);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const field = (label: string): HTMLInputElement =>
    Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('tui-textfield'))
      .find((textfield) => textfield.querySelector('label')?.textContent?.trim() === label)!
      .querySelector('input')!;

  const typeInto = async (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const saveButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('footer button');

  const channelError = () =>
    fixture.nativeElement.querySelector('#channel-error').textContent.trim();

  const save = async () => {
    saveButton().click();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    updateNetowrkSettings = vi.fn(() => of(undefined));
    const notificationStep = {
      SuccessType: vi.fn().mockReturnThis(),
      ErrorType: vi.fn().mockReturnThis(),
      BottomRight: vi.fn().mockReturnThis(),
      Show: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [
        NetworkSettingsComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {},
            es: {},
            'pages/network-settings/en': english,
            'pages/network-settings/es': spanish,
          },
          translocoConfig: { availableLangs: ['en', 'es'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: AdvancedSettingsService, useValue: { updateNetowrkSettings } },
        { provide: NotificationService, useValue: { Message: () => notificationStep } },
      ],
    }).compileComponents();

    await createComponent({
      accessPointName: 'Test access point',
      accessPointPassword: 'test-password',
      accessPointSecurity: 1,
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show channel 6 and country GB when the API returns neither', () => {
    expect(field('Wi-Fi Channel').value).toBe('6');
    expect(field('Country Code').value).toBe('GB');
  });

  it('should show the channel and country returned by the API', async () => {
    await createComponent({
      accessPointName: 'Test access point',
      accessPointPassword: '',
      accessPointSecurity: 0,
      channel: 11,
      country: 'ES',
    });

    expect(field('Wi-Fi Channel').value).toBe('11');
    expect(field('Country Code').value).toBe('ES');
  });

  it.each`
    channel
    ${''}
    ${'0'}
    ${'12'}
    ${'1.5'}
  `('should show an error and block saving when the channel is "$channel"', async ({ channel }) => {
    await typeInto(field('Wi-Fi Channel'), channel);
    await save();

    expect(channelError()).toBe('Enter a channel between 1 and 11');
    expect(field('Wi-Fi Channel').getAttribute('aria-invalid')).toBe('true');
    expect(saveButton().disabled).toBe(true);
    expect(updateNetowrkSettings).not.toHaveBeenCalled();
  });

  it.each`
    channel
    ${'1'}
    ${'11'}
  `('should allow saving channel $channel', async ({ channel }) => {
    await typeInto(field('Wi-Fi Channel'), channel);

    expect(channelError()).toBe('');
    expect(field('Wi-Fi Channel').value).toBe(channel);
    expect(saveButton().disabled).toBe(false);
  });

  it('should save the channel and country the user entered', async () => {
    await typeInto(field('Wi-Fi Channel'), '1');
    await typeInto(field('Country Code'), 'es');

    await save();

    expect(updateNetowrkSettings).toHaveBeenCalledWith(
      expect.objectContaining({ ssid: 'Test access point', channel: 1, country: 'ES' }),
    );
  });

  it('should show the channel and country texts in Spanish', async () => {
    TestBed.inject(TranslocoService).setActiveLang('es');
    await createComponent({
      accessPointName: 'Test access point',
      accessPointPassword: 'test-password',
      accessPointSecurity: 1,
    });

    await typeInto(field('Canal Wi-Fi'), '12');

    expect(field('Código de país').value).toBe('GB');
    expect(channelError()).toBe('Introduzca un canal entre 1 y 11');
  });
});
