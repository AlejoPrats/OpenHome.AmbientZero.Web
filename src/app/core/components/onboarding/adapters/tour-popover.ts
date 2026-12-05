import type { PopoverDOM } from 'driver.js';

export class TourPopover {
  constructor(private readonly popover: PopoverDOM) {}

  setTheme(theme: 'light' | 'dark'): void {
    this.popover.wrapper.setAttribute('tuiTheme', theme);
  }

  setPreviousLabel(label: string): void {
    this.popover.previousButton.setAttribute('aria-label', label);
  }

  setNextLabel(label: string): void {
    this.popover.nextButton.setAttribute('aria-label', label);
  }

  focusNextButton(): void {
    queueMicrotask(() => this.popover.nextButton.focus());
  }

  setTitle(title: string): void {
    this.popover.title.textContent = title;
  }

  addButton(label: string, onClick: () => void): void {
    const button = document.createElement('button');
    button.textContent = label;
    button.className = 'onboarding-popover-footer-button';
    button.onclick = onClick;
    this.popover.footer.prepend(button);
  }

  replaceContent(): HTMLElement {
    const { closeButton, description, footer, nextButton, previousButton } = this.popover;
    [nextButton, previousButton, closeButton, footer].forEach(
      (element) => (element.style.display = 'none'),
    );

    const host = document.createElement('div');
    host.id = 'driver-angular-host';
    description.replaceChildren(host);
    return host;
  }
}
