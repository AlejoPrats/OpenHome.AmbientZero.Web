import { TourTarget, tourTargetSelector } from 'app/core/components/onboarding/models/tour-target';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkSettingsComponent } from './network-settings.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('NetworkSettingsComponent', () => {
  let component: NetworkSettingsComponent;
  let fixture: ComponentFixture<NetworkSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkSettingsComponent, getTranslationModuleMock()],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkSettingsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', {
      accessPointName: 'Test access point',
      accessPointPassword: 'test-password',
      accessPointSecurity: 1,
    });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the saved authentication method', () => {
    expect(
      fixture.nativeElement.querySelector(
        'input[placeholder="pagesNetworkSettings.access-point-security"]',
      ).value,
    ).toBe('pagesNetworkSettings.password-protected');
  });

  it('should mark the access point section for the onboarding tour', () => {
    expect(
      fixture.nativeElement.querySelector(tourTargetSelector(TourTarget.AdvancedSettingsApSection))
        ?.textContent,
    ).toContain('pagesNetworkSettings.title');
  });

  it.each`
    target
    ${TourTarget.AccessPointName}
    ${TourTarget.AccessPointPassword}
    ${TourTarget.AccessPointChannel}
    ${TourTarget.AccessPointNetworkScan}
    ${TourTarget.AccessPointAuthentication}
  `('should name the $target element for the tour', ({ target }) => {
    expect(fixture.nativeElement.querySelector(tourTargetSelector(target))).not.toBeNull();
  });
});
