// The theme switch's script, for src/components/ThemeSelect.astro.

type Theme = 'dark' | 'light';

/** The key Starlight's head script reads the saved theme from. */
const storageKey = 'starlight-theme';
const root = document.documentElement;
const systemLight = matchMedia('(prefers-color-scheme: light)');

const currentTheme = (): Theme => (root.dataset.theme === 'light' ? 'light' : 'dark');

// Storage can be blocked (privacy settings, sandboxed frames): the choice then lasts until the
// next page load.
function savedTheme(): string | null {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}
function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // Not saved.
  }
}

// Only the button saves a theme, so a visitor who never presses it follows their system.
systemLight.addEventListener('change', (event) => {
  if (!savedTheme()) root.dataset.theme = event.matches ? 'light' : 'dark';
});

class ThemeToggle extends HTMLElement {
  // Keeps aria-checked in step with data-theme, however the theme changed: this button, the
  // copy of it in the mobile menu, or a change of the system's setting.
  #observer: MutationObserver | undefined;

  connectedCallback() {
    const button = this.querySelector('button');
    if (!button) return;
    const sync = () => button.setAttribute('aria-checked', String(currentTheme() === 'dark'));
    button.setAttribute('role', 'switch');
    sync();
    this.#observer = new MutationObserver(sync);
    this.#observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    button.addEventListener('click', () => {
      const theme = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      saveTheme(theme);
      // The icon shown is now the new theme's own, and stays until the pointer has left and come
      // back, or the click would look undone.
      delete button.dataset.preview;
    });
    // Not for a touch, which has no hover: it would show the other icon during the tap.
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'touch') button.dataset.preview = '';
    });
    button.addEventListener('pointerleave', () => delete button.dataset.preview);
  }

  disconnectedCallback() {
    this.#observer?.disconnect();
  }
}
customElements.define('theme-toggle', ThemeToggle);
