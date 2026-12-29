import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectDiagramsDrawn } from './helpers';

// axe-core on one page of each layout, in both themes: any violation fails the test. Contrast is
// checked against the colours as painted, so each theme gets its own run.

const THEMES = ['light', 'dark'] as const;

const PAGES = [
  { name: 'the home page', path: '/', diagrams: true },
  { name: 'a docs page', path: '/getting-started/', diagrams: false },
  { name: 'the MDX diagrams page', path: '/writing-diagrams/', diagrams: true },
  { name: 'the customizing page', path: '/customizing/', diagrams: false },
  { name: 'the deploying page', path: '/deploying/', diagrams: false },
  { name: 'the AI tools page', path: '/ai-tools/', diagrams: false },
  { name: 'the gallery', path: '/gallery/', diagrams: true },
  { name: 'the style guide overview', path: '/style-guide/', diagrams: false },
  { name: 'the Markdown style guide', path: '/style-guide/markdown/', diagrams: false },
  { name: 'the code blocks style guide', path: '/style-guide/code-blocks/', diagrams: false },
  { name: 'the components style guide', path: '/style-guide/components/', diagrams: false },
  { name: 'the diagrams style guide', path: '/style-guide/diagrams/', diagrams: true },
  { name: 'the 404 page', path: '/no-such-page/', diagrams: false },
];

/** Opens a page in a theme and waits until its fonts are loaded and its diagrams are drawn. */
async function openInTheme(
  page: Page,
  path: string,
  theme: (typeof THEMES)[number],
  diagrams: boolean,
): Promise<void> {
  // Both the saved choice Starlight's head script reads and the system setting, so the page loads
  // in this theme and nothing switches it (and its colour transitions) during the scan.
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript((saved) => localStorage.setItem('starlight-theme', saved), theme);
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  if (diagrams) await expectDiagramsDrawn(page);
  await page.evaluate(() => document.fonts.ready);
  // Expressive Code's script makes a code block that scrolls sideways focusable (tabindex="0")
  // some time after load. Scanning before then reports scrollable-region-focusable at random.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          [...document.querySelectorAll('.expressive-code pre')].filter(
            (pre) => pre.scrollWidth > pre.clientWidth && !pre.hasAttribute('tabindex'),
          ).length,
      ),
    )
    .toBe(0);
}

/**
 * axe with the known problems this repository can't fix set aside. Each is reported where it can
 * be fixed; remove its line once it is.
 */
function axe(page: Page): AxeBuilder {
  return (
    new AxeBuilder({ page })
      // Mermaid gives each diagram's <svg> role="img" with no accessible name unless the diagram
      // sets accTitle. The figure's caption describes it, but is not tied to the <svg>. To be fixed
      // in astro-mermaid-kit or Mermaid; until then the rule is off for every page.
      .disableRules(['svg-img-alt'])
      // Starlight's search button is named "Search" while it also shows the shortcut (Ctrl K), so
      // its visible text is not all in its name (label-content-name-mismatch). Starlight's markup.
      .exclude('site-search button[data-open-modal]')
      // A Markdown task list (`- [x]`) becomes a disabled checkbox with no label, its text beside it
      // rather than tied to it (label). The markup comes from remark-gfm, through Astro's Markdown.
      .exclude('.task-list-item > input[type="checkbox"]')
  );
}

/**
 * Expressive Code's script gives a code block that scrolls sideways role="region" with no name, so
 * a page with two of them has two landmarks that can't be told apart (landmark-unique). To be
 * fixed in Expressive Code; the rule stays on for every other landmark.
 */
function isUnnamedCodeRegion(rule: string, target: unknown[]): boolean {
  return rule === 'landmark-unique' && target.join(' ').includes('.expressive-code');
}

for (const { name, path, diagrams } of PAGES) {
  for (const theme of THEMES) {
    test(`axe finds no accessibility violations on ${name}, ${theme} theme`, async ({ page }) => {
      await openInTheme(page, path, theme, diagrams);
      const { violations } = await axe(page).analyze();
      const summary = violations
        .map((v) => ({ ...v, nodes: v.nodes.filter((n) => !isUnnamedCodeRegion(v.id, n.target)) }))
        .filter((v) => v.nodes.length > 0)
        .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
      expect(summary).toEqual([]);
    });
  }
}
