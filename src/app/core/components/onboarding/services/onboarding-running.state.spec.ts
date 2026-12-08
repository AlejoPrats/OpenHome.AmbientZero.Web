import { TestBed } from '@angular/core/testing';

import { OnboardingRunningState } from './onboarding-running.state';

describe('OnboardingRunningState', () => {
  let service: OnboardingRunningState;

  beforeEach(() => {
    service = TestBed.inject(OnboardingRunningState);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should not be running at first', () => {
    expect(service.isRunning()).toBe(false);
  });

  it.each`
    running
    ${true}
    ${false}
  `('should report running as $running once set', ({ running }: { running: boolean }) => {
    service.setRunning(running);

    expect(service.isRunning()).toBe(running);
  });
});
