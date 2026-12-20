import { expect, test, type Locator } from '@playwright/test';

/** The space between the end of a heading's text and its anchor link icon, in ems of the heading. */
async function iconGap(wrapper: Locator): Promise<number> {
  return wrapper.evaluate((element) => {
    const heading = element.firstElementChild as HTMLElement;
    const lastLine = [...heading.getClientRects()].at(-1)!;
    const textEnd = lastLine.right - parseFloat(getComputedStyle(heading).paddingRight);
    const gap =
      element.querySelector('.sl-anchor-link svg')!.getBoundingClientRect().left - textEnd;
    return gap / parseFloat(getComputedStyle(heading).fontSize);
  });
}

// Heading anchor links (src/styles/theme.css): room after the text on every page, none on the
// home page.
test.describe('heading anchor links', () => {
  for (const width of [375, 1280]) {
    test(`leave room after the heading text at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/getting-started/');
      const wrappers = page.locator('.sl-markdown-content .sl-heading-wrapper');
      expect(await wrappers.count()).toBeGreaterThan(0);
      for (const wrapper of await wrappers.all()) {
        expect(await iconGap(wrapper)).toBeGreaterThanOrEqual(0.35);
      }
    });
  }

  test('are not shown on the home page', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const links = page.locator('.sl-markdown-content .sl-anchor-link');
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link).toBeHidden();
  });
});
