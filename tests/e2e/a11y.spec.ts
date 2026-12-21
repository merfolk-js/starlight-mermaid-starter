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
function axe(page: Page, theme: (typeof THEMES)[number]): AxeBuilder {
  const builder = new AxeBuilder({ page })
    // Mermaid gives each diagram's <svg> role="img" with no accessible name unless the diagram
    // sets accTitle. The figure's caption describes it, but is not tied to the <svg>. To be fixed
    // in astro-mermaid-kit or Mermaid; until then the rule is off for every page.
    .disableRules(['svg-img-alt'])
    // Starlight's search button is named "Search" while it also shows the shortcut (Ctrl K), so
    // its visible text is not all in its name (label-content-name-mismatch). Starlight's markup.
    .exclude('site-search button[data-open-modal]')
    // A Markdown task list (`- [x]`) becomes a disabled checkbox with no label, its text beside it
    // rather than tied to it (label). The markup comes from remark-gfm, through Astro's Markdown.
    .exclude('.task-list-item > input[type="checkbox"]');
  // The home page's lint demo prints its error and its explanation in the logo's pink and amber.
  // The light theme's values are below 4.5:1 on the pane; darkening them is a brand decision.
  if (theme === 'light') builder.exclude('.lint-demo .out .err').exclude('.lint-demo .out .why');
  return builder;
}

for (const { name, path, diagrams } of PAGES) {
  for (const theme of THEMES) {
    test(`axe finds no accessibility violations on ${name}, ${theme} theme`, async ({ page }) => {
      await openInTheme(page, path, theme, diagrams);
      const { violations } = await axe(page, theme).analyze();
      const summary = violations.map(
        (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`,
      );
      expect(summary).toEqual([]);
    });
  }
}
