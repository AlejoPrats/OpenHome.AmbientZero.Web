import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordStrengthComponent } from './password-strength.component';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('PasswordStrengthComponent', () => {
  let component: PasswordStrengthComponent;
  let fixture: ComponentFixture<PasswordStrengthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasswordStrengthComponent, getTranslationModuleMock()],
    }).compileComponents();

    fixture = TestBed.createComponent(PasswordStrengthComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('passwordInput', '');
    fixture.componentRef.setInput('minPasswordLength', 8);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each`
    password          | label
    ${'short'}        | ${'passwordStrength.weak'}
    ${'password'}     | ${'passwordStrength.weak'}
    ${'Password'}     | ${'passwordStrength.normal'}
    ${'Password1234'} | ${'passwordStrength.strong'}
  `('should rate "$password" as $label', async ({ password, label }) => {
    fixture.componentRef.setInput('passwordInput', password);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('span').textContent).toBe(label);
  });
});
