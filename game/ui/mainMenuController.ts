import type { MainMenuModel } from './types';

type MenuAction = (id: string) => void;

export class MainMenuController {
  private readonly root: HTMLElement;
  private readonly greeting: HTMLElement;
  private readonly wallet: HTMLElement;
  private readonly optionButtons: HTMLButtonElement[];
  private readonly activate: MenuAction;
  private readonly highlights: HTMLButtonElement;
  private readonly signOut: HTMLButtonElement;
  private lastGreeting = '';
  private lastWallet = '';
  private focusIndex = -1;

  constructor(root: HTMLElement, activate: MenuAction) {
    this.root = root;
    this.activate = activate;
    this.greeting = this.requireElement('[data-menu-greeting]');
    this.wallet = this.requireElement('[data-menu-wallet]');
    this.optionButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-menu-option]')];
    this.highlights = this.requireButton('[data-menu-action="highlights"]');
    this.signOut = this.requireButton('[data-menu-action="sign-out"]');

    if (this.optionButtons.length === 0) throw new Error('Main menu has no game mode buttons.');
    for (const button of this.optionButtons) {
      const id = button.dataset.menuOption;
      if (!id) throw new Error('Every main menu button must have a mode identifier.');
      button.addEventListener('click', () => this.activate(id));
    }

    this.highlights.addEventListener('click', () => this.activate('highlights'));
    this.signOut.addEventListener('click', () => this.activate('sign-out'));
  }

  update(view: MainMenuModel | null): void {
    this.root.hidden = view === null;
    if (!view) {
      this.focusIndex = -1;
      return;
    }

    const greeting = `${view.guestMode ? 'WELCOME' : 'WELCOME BACK'}, ${view.userName}`;
    if (greeting !== this.lastGreeting) {
      this.greeting.textContent = greeting;
      this.lastGreeting = greeting;
    }

    const wallet = `${view.coins.toLocaleString()} GC`;
    if (wallet !== this.lastWallet) {
      this.wallet.textContent = wallet;
      this.lastWallet = wallet;
    }

    if (view.focusIndex !== this.focusIndex) {
      this.optionButtons.forEach((button, index) => {
        const selected = index === view.focusIndex;
        button.classList.toggle('is-focused', selected);
        button.setAttribute('aria-current', selected ? 'true' : 'false');
      });
      this.focusIndex = view.focusIndex;
    }
  }

  private requireElement<T extends HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);
    if (!element) throw new Error(`Main menu is missing ${selector}.`);
    return element;
  }

  private requireButton(selector: string): HTMLButtonElement {
    return this.requireElement<HTMLButtonElement>(selector);
  }
}
