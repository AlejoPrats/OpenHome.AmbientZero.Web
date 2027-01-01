import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { NetworkIconComponent } from './network-icon.component';
import { IconComponent } from '../../icon/icon.component';
import { IconName } from '../../icon/icon-name.enum';
import { NetworkStatus } from 'app/shared/enums/network-status.enum';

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

  it.each`
    state          | status                     | icon
    ${'unknown'}   | ${NetworkStatus.Unknown}   | ${IconName.Cloud}
    ${'reporting'} | ${NetworkStatus.Reporting} | ${IconName.CloudCheck}
    ${'stale'}     | ${NetworkStatus.Stale}     | ${IconName.CloudOff}
  `('should show the icon of a network that is $state', ({ status, icon }) => {
    fixture.componentRef.setInput('networkStatus', status);
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.directive(IconComponent)).componentInstance.name()).toBe(
      icon,
    );
  });
});
