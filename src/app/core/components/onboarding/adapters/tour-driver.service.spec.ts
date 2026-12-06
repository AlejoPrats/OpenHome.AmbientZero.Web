import { TestBed } from '@angular/core/testing';
import { Config, Driver, PopoverDOM } from 'driver.js';

import { DRIVER_FACTORY } from './driver-factory.token';
import { TourDriverOptions, TourDriverService } from './tour-driver.service';
import { TourPopover } from './tour-popover';

describe('TourDriverService', () => {
  let service: TourDriverService;
  let driver: Pick<
    Driver,
    | 'drive'
    | 'refresh'
    | 'moveNext'
    | 'movePrevious'
    | 'destroy'
    | 'getActiveIndex'
    | 'getActiveElement'
    | 'getConfig'
    | 'setConfig'
  >;
  let createDriver: ReturnType<typeof vi.fn<(config?: Config) => Driver>>;
  let options: TourDriverOptions;

  const config = () => createDriver.mock.lastCall![0]!;

  beforeEach(() => {
    driver = {
      drive: vi.fn(),
      refresh: vi.fn(),
      moveNext: vi.fn(),
      movePrevious: vi.fn(),
      destroy: vi.fn(),
      getActiveIndex: vi.fn(() => 3),
      getActiveElement: vi.fn(),
      getConfig: vi.fn(() => ({ animate: true })),
      setConfig: vi.fn(),
    };
    createDriver = vi.fn(() => driver as Driver);
    options = {
      steps: [
        {
          element: '#nav-help',
          title: 'Title',
          description: 'Description',
          side: 'right',
          canInteract: false,
          keyboardControl: false,
          onRender: vi.fn(),
        },
      ],
      nextLabel: 'Next',
      previousLabel: 'Back',
      doneLabel: 'Finish',
      onDestroyed: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: DRIVER_FACTORY, useValue: createDriver }],
    });
    service = TestBed.inject(TourDriverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('before the tour starts', () => {
    it.each`
      action                    | run
      ${'move forward'}         | ${(tour: TourDriverService) => tour.next()}
      ${'move back'}            | ${(tour: TourDriverService) => tour.previous()}
      ${'resume'}               | ${(tour: TourDriverService) => tour.resume(1)}
      ${'stop'}                 | ${(tour: TourDriverService) => tour.stop()}
      ${'click the active one'} | ${(tour: TourDriverService) => tour.clickActiveElement()}
    `(
      'should ignore the request to $action',
      ({ run }: { run: (tour: TourDriverService) => void }) => {
        expect(() => run(service)).not.toThrow();
        expect(createDriver).not.toHaveBeenCalled();
      },
    );

    it('should be at the first step', () => {
      expect(service.activeIndex()).toBe(0);
    });
  });

  describe('when the tour starts', () => {
    beforeEach(() => {
      service.start(options, 2);
    });

    it('should open the requested step', () => {
      expect(driver.drive).toHaveBeenCalledWith(2);
    });

    it('should use the given labels', () => {
      expect(config()).toMatchObject({
        nextBtnText: '→',
        prevBtnText: '←',
        doneBtnText: 'Finish',
      });
    });

    it('should name the previous button with the given label', () => {
      const previousButton = document.createElement('button');

      config().steps![0].popover!.onPopoverRender!(
        { previousButton, nextButton: document.createElement('button') } as PopoverDOM,
        {
          config: config(),
          state: {},
          driver: driver as Driver,
        },
      );

      expect(previousButton.getAttribute('aria-label')).toBe('Back');
    });

    it('should place each step next to its element', () => {
      expect(config().steps).toMatchObject([
        {
          element: '#nav-help',
          disableActiveInteraction: true,
          popover: { title: 'Title', description: 'Description', side: 'right' },
        },
      ]);
    });

    describe('with several steps', () => {
      beforeEach(() => {
        options.steps = [options.steps[0], { ...options.steps[0], element: '#nav-sensors' }];
        service.start(options, 0);
      });

      it.each`
        index | label
        ${0}  | ${'Next'}
        ${1}  | ${'Finish'}
      `(
        'should name the next button of step $index as $label',
        ({ index, label }: { index: number; label: string }) => {
          const nextButton = document.createElement('button');

          config().steps![index].popover!.onPopoverRender!(
            { previousButton: document.createElement('button'), nextButton } as PopoverDOM,
            {
              config: config(),
              state: {},
              driver: driver as Driver,
            },
          );

          expect(nextButton.getAttribute('aria-label')).toBe(label);
        },
      );
    });

    it('should let each step render its popover', () => {
      config().steps![0].popover!.onPopoverRender!(
        {
          previousButton: document.createElement('button'),
          nextButton: document.createElement('button'),
        } as PopoverDOM,
        {
          config: config(),
          state: {},
          driver: driver as Driver,
        },
      );

      expect(options.steps[0].onRender).toHaveBeenCalledWith(expect.any(TourPopover));
    });

    it('should place the popover again once its element is highlighted', () => {
      config().onHighlighted!(undefined, config().steps![0], {
        config: config(),
        state: {},
        driver: driver as Driver,
      });

      expect(driver.refresh).toHaveBeenCalledTimes(1);
    });

    it('should apply the keyboard control of a step when it is highlighted', () => {
      config().steps![0].onHighlightStarted!(undefined, config().steps![0], {
        config: config(),
        state: {},
        driver: driver as Driver,
      });

      expect(driver.setConfig).toHaveBeenCalledExactlyOnceWith({
        animate: true,
        allowKeyboardControl: false,
      });
    });

    it('should report the active step', () => {
      expect(service.activeIndex()).toBe(3);
    });

    it('should move to the next step', () => {
      service.next();

      expect(driver.moveNext).toHaveBeenCalledTimes(1);
    });

    it('should move to the previous step', () => {
      service.previous();

      expect(driver.movePrevious).toHaveBeenCalledTimes(1);
    });

    it('should resume at the given step', () => {
      service.resume(5);

      expect(driver.drive).toHaveBeenLastCalledWith(5);
    });

    it('should stop', () => {
      service.stop();

      expect(driver.destroy).toHaveBeenCalledTimes(1);
    });

    it('should click the highlighted element', () => {
      const button = document.createElement('button');
      const onClick = vi.fn();
      button.onclick = onClick;
      vi.mocked(driver.getActiveElement).mockReturnValue(button);

      service.clickActiveElement();

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('should not fail when the step has no element to highlight', () => {
      expect(() => service.clickActiveElement()).not.toThrow();
    });
  });
});
