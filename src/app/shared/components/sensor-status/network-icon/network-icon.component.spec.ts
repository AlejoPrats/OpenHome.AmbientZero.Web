import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkIconComponent } from './network-icon.component';

describe('NetworkIconComponent', () => {
  let component: NetworkIconComponent;
  let fixture: ComponentFixture<NetworkIconComponent>;
  const networkStatus: number = 0;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkIconComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NetworkIconComponent);
    fixture.componentRef.setInput('networkStatus', networkStatus);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
