import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// a11y.spec.ts checks each page as it loads. This checks what only shows under the pointer or with
// keyboard focus: one control of each kind is hovered, then focused, and its text must keep its
// contrast and its focus must show.

const THEMES = ['light', 'dark'] as const;

const PAGES = [
  { name: 'the home page', path: '/' },
  { name: 'a docs page', path: '/getting-started/' },
  { name: 'the components style guide', path: '/style-guide/components/' },
];

for (const { name, path } of PAGES) {
  for (const theme of THEMES) {
    test(`controls keep their contrast and show focus on ${name}, ${theme} theme`, async ({
      page,
    }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.addInitScript((saved) => localStorage.setItem('starlight-theme', saved), theme);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // A colour on its way from one state to the next would be measured part-way.
      await page.addStyleTag({
        content: '*, *::before, *::after { transition: none !important; }',
      });
      await page.evaluate(() => document.fonts.ready);

      // Number one control of each kind: the same tag and classes in the same part of the page.
      const count = await page.evaluate(() => {
        const seen = new Set<string>();
        let next = 0;
        for (const control of document.querySelectorAll<HTMLElement>(
          'a[href], button, summary, [role="tab"]',
        )) {
          const box = control.getBoundingClientRect();
          if (box.width === 0 || box.height === 0) continue;
          if (getComputedStyle(control).visibility === 'hidden') continue;
          if (control.closest('pre.mermaid, svg, dialog:not([open])')) continue;
          const kind = [
            control.tagName,
            control.className,
            control.getAttribute('aria-current') ?? '',
            control.getAttribute('aria-selected') ?? '',
            control.parentElement?.className ?? '',
            control.closest('header, nav, footer, aside, main')?.tagName ?? '',
          ].join('|');
          if (seen.has(kind)) continue;
          seen.add(kind);
          control.dataset.stateCheck = String(next++);
        }
        return next;
      });
      expect(count).toBeGreaterThan(5);

      // A key press first, so the browser shows focus as it does for keyboard use.
      await page.keyboard.press('Tab');
      const problems: string[] = [];
      for (let i = 0; i < count; i++) {
        const selector = `[data-state-check="${i}"]`;
        const control = page.locator(selector);
        const label = await control.evaluate(
          (el) => `<${el.tagName.toLowerCase()}> "${(el.textContent ?? '').trim().slice(0, 30)}"`,
        );
        for (const state of ['hover', 'focus'] as const) {
          try {
            if (state === 'hover') await control.hover({ timeout: 2000 });
            else await control.focus({ timeout: 2000 });
          } catch {
            // Covered by something else, or not focusable: nothing to measure in this state.
            continue;
          }
          const { violations } = await new AxeBuilder({ page })
            .include(selector)
            .withRules(['color-contrast'])
            .analyze();
          for (const node of violations.flatMap((v) => v.nodes)) {
            problems.push(`${label} on ${state}: ${node.any.map((c) => c.message).join(' ')}`);
          }
          if (state === 'focus') {
            const shown = await control.evaluate((el) => {
              const style = getComputedStyle(el);
              const outline = style.outlineStyle !== 'none' && style.outlineWidth !== '0px';
              return !el.matches(':focus-visible') || outline || style.boxShadow !== 'none';
            });
            if (!shown) problems.push(`${label} on focus: no outline or shadow shows it`);
          }
        }
        await page.mouse.move(0, 0);
      }
      expect(problems).toEqual([]);
    });
  }
}
