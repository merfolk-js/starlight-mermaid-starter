import { expect, type Page, test } from '@playwright/test';

// The footer (src/components/Footer.astro) is laid out by the width of the page's text: the logo
// beside the columns on a wide home page, over them on a docs page, and two columns on a phone.

const HOME = '/';
const DOCS = '/getting-started/';
const PARTS = '.site-footer :is(.site-title, .footer-about p, .heading, nav a)';

/** The footer's box and its parts' boxes, and whether the page scrolls sideways. */
function measure(page: Page) {
  return page.evaluate((parts) => {
    const box = (el: Element) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      return { left, right, top, bottom };
    };
    const footer = document.querySelector('.site-footer');
    const about = document.querySelector('.site-footer .footer-about');
    const nav = document.querySelector('.site-footer nav');
    if (!footer || !about || !nav) throw new Error('no footer');
    return {
      footer: box(footer),
      about: box(about),
      nav: box(nav),
      parts: [...document.querySelectorAll(parts)].map(box),
      columns: getComputedStyle(nav).gridTemplateColumns.split(' ').length,
      scrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  }, PARTS);
}

for (const path of [HOME, DOCS]) {
  for (const width of [320, 375, 600, 800, 1024, 1280, 1600]) {
    test(`nothing in the footer overlaps or is cut off on ${path} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const { footer, parts, scrolls } = await measure(page);
      expect(scrolls).toBe(false);
      expect(parts.length).toBeGreaterThan(10);
      for (const [i, a] of parts.entries()) {
        expect(a.left).toBeGreaterThanOrEqual(footer.left - 0.5);
        expect(a.right).toBeLessThanOrEqual(footer.right + 0.5);
        for (const b of parts.slice(i + 1)) {
          const apart =
            a.right <= b.left + 1 ||
            b.right <= a.left + 1 ||
            a.bottom <= b.top + 1 ||
            b.bottom <= a.top + 1;
          expect(apart, `parts ${JSON.stringify(a)} and ${JSON.stringify(b)}`).toBe(true);
        }
      }
    });
  }
}

test('the logo is beside the columns on a wide home page, and over them on a docs page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  const home = await measure(page);
  expect(home.about.right).toBeLessThan(home.nav.left);
  expect(home.columns).toBe(3);

  await page.goto(DOCS);
  const docs = await measure(page);
  expect(docs.about.bottom).toBeLessThan(docs.nav.top);
  expect(docs.columns).toBe(3);
});

test('on a phone the columns are two across', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(DOCS);
  const { about, nav, columns } = await measure(page);
  expect(about.bottom).toBeLessThan(nav.top);
  expect(columns).toBe(2);
});
