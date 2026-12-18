import { TourTarget, tourTargetSelector } from 'app/core/components/onboarding/models/tour-target';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SecuritySettingsComponent } from './security-settings.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('SecuritySettingsComponent', () => {
  let component: SecuritySettingsComponent;
  let fixture: ComponentFixture<SecuritySettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SecuritySettingsComponent, getTranslationModuleMock()],
    }).compileComponents();

    fixture = TestBed.createComponent(SecuritySettingsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('data', {
      applicationSecurity: 0,
      sshPassword: 'test-password',
    });
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the saved protection level', () => {
    expect(
      fixture.nativeElement.querySelector(
        `${tourTargetSelector(TourTarget.AdvancedSettingsApplicationSecuritySection)} input`,
      ).value,
    ).toBe('pagesSecuritySettings.open');
  });
});
