// The "Copy page" button's script, for src/components/PageTitle.astro.

const LABEL = 'Copy page';

/**
 * Copies text that is still loading. Safari allows a clipboard write only in the click itself, so it
 * is given the promise. Browsers without `ClipboardItem` allow the write once the text is there.
 */
async function write(text: Promise<string>) {
  if (!('ClipboardItem' in window)) return navigator.clipboard.writeText(await text);
  const blob = text.then((value) => new Blob([value], { type: 'text/plain' }));
  // eslint-disable-next-line baseline-js/use-baseline -- Not Widely available yet; the check above covers browsers without it.
  await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
}

class PageActions extends HTMLElement {
  #timer = 0;

  connectedCallback() {
    this.querySelector('button')?.addEventListener('click', () => void this.#copy());
  }

  async #copy() {
    try {
      await write(this.#text());
      this.#say('Copied', true);
    } catch {
      this.#say('Copy failed');
    }
  }

  async #text() {
    const response = await fetch(this.dataset.href ?? '');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.text();
  }

  /** Shows a message in the button for two seconds, and gives it to screen readers. */
  #say(message: string, copied = false) {
    const label = this.querySelector('[data-label]');
    const status = this.querySelector('[role="status"]');
    if (!label || !status) return;
    label.textContent = message;
    status.textContent = message;
    this.toggleAttribute('data-copied', copied);
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => {
      label.textContent = LABEL;
      status.textContent = '';
      this.removeAttribute('data-copied');
    }, 2000);
  }
}

customElements.define('page-actions', PageActions);
