import { PopoverDOM } from 'driver.js';

import { TourPopover } from './tour-popover';

describe('TourPopover', () => {
  let popover: PopoverDOM;
  let tourPopover: TourPopover;

  beforeEach(() => {
    popover = {
      wrapper: document.createElement('div'),
      arrow: document.createElement('div'),
      title: document.createElement('header'),
      description: document.createElement('div'),
      footer: document.createElement('footer'),
      progress: document.createElement('span'),
      previousButton: document.createElement('button'),
      nextButton: document.createElement('button'),
      closeButton: document.createElement('button'),
      footerButtons: document.createElement('span'),
    };
    popover.nextButton.textContent = '→';
    tourPopover = new TourPopover(popover, false);
  });

  it('should apply the given theme', () => {
    tourPopover.setTheme('dark');

    expect(popover.wrapper.getAttribute('tuiTheme')).toBe('dark');
  });

  it('should name the previous button', () => {
    tourPopover.setPreviousLabel('Back');

    expect(popover.previousButton.getAttribute('aria-label')).toBe('Back');
  });

  it('should name the next button', () => {
    tourPopover.setNextLabel('Next');

    expect(popover.nextButton.getAttribute('aria-label')).toBe('Next');
  });

  it('should keep the arrow on the next button', () => {
    tourPopover.setNextLabel('Next');

    expect(popover.nextButton.textContent).toBe('→');
  });

  describe('on the last step', () => {
    beforeEach(() => {
      tourPopover = new TourPopover(popover, true);
      tourPopover.setNextLabel('Finish');
    });

    it('should show the label on the next button', () => {
      expect(popover.nextButton.textContent).toBe('Finish');
    });

    it('should name the next button with the label', () => {
      expect(popover.nextButton.getAttribute('aria-label')).toBe('Finish');
    });
  });

  it('should show the description as plain text', () => {
    tourPopover.setDescription('<b>Description</b>');

    expect(popover.description.textContent).toBe('<b>Description</b>');
  });

  it('should focus the next button once the popover is shown', async () => {
    document.body.append(popover.nextButton);

    tourPopover.focusNextButton();
    await Promise.resolve();

    expect(document.activeElement).toBe(popover.nextButton);
    popover.nextButton.remove();
  });

  it('should show the title as plain text', () => {
    tourPopover.setTitle('<b>Title</b>');

    expect(popover.title.textContent).toBe('<b>Title</b>');
  });

  it('should add a button at the start of the footer', () => {
    popover.footer.append(popover.footerButtons);

    tourPopover.addButton('Extra', vi.fn());

    expect(popover.footer.firstElementChild?.textContent).toBe('Extra');
  });

  it('should return the added button', () => {
    const button = tourPopover.addButton('Extra', vi.fn());

    expect(button.parentElement).toBe(popover.footer);
  });

  it('should run the action of an added button when it is clicked', () => {
    const onClick = vi.fn();
    tourPopover.addButton('Extra', onClick);

    popover.footer.querySelector('button')!.click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should replace the description with an empty host', () => {
    popover.description.textContent = 'Description';

    const host = tourPopover.replaceContent();

    expect(Array.from(popover.description.childNodes)).toEqual([host]);
    expect(host.childNodes).toHaveLength(0);
  });

  it.each`
    control
    ${'footer'}
    ${'previousButton'}
    ${'nextButton'}
    ${'closeButton'}
  `(
    'should hide the $control when its content is replaced',
    ({ control }: { control: keyof PopoverDOM }) => {
      tourPopover.replaceContent();

      expect(popover[control].style.display).toBe('none');
    },
  );
});
