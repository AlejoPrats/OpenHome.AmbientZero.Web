import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordChangeComponent } from './password-change.component';
import { PasswordChangeResult } from './password-change-result';
import { getTranslationModuleMock } from 'app/shared/mocks/translation-module.mock';

describe('PasswordChangeComponent', () => {
  let component: PasswordChangeComponent;
  let fixture: ComponentFixture<PasswordChangeComponent>;
  let validation: PasswordChangeResult | undefined;

  const type = async (password: string) => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#password');
    input.value = password;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PasswordChangeComponent, getTranslationModuleMock()],
    }).compileComponents();

    fixture = TestBed.createComponent(PasswordChangeComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('minPasswordLength', 8);
    fixture.componentRef.setInput('isPasswordConfirmationEnabled', false);
    component.passwordValidation.subscribe((result) => (validation = result));
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept a password with exactly the minimum length', async () => {
    await type('12345678');

    expect(validation).toEqual({ isValid: true, password: '12345678' });
    expect(fixture.nativeElement.querySelector('app-password-strength')).not.toBeNull();
  });

  it('should reject a password one character shorter than the minimum', async () => {
    await type('1234567');

    expect(validation).toEqual({ isValid: false, password: '' });
    expect(fixture.nativeElement.textContent).toContain('passwordChange.too-short');
  });
});
