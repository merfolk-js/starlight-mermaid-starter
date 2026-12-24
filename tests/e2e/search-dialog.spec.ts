import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

// The search dialog (src/styles/search.css and src/components/Search.astro). Its markup is
// Pagefind's, so a Starlight or Pagefind bump can break the styles.

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`${locator.toString()} not drawn`);
  return box;
}

async function openSearch(page: Page): Promise<Locator> {
  await page.goto('/getting-started/');
  const field = page.locator('.pagefind-ui__search-input');
  // Pagefind draws the field once the browser is idle.
  await expect(field).toBeAttached();
  await page.locator('button[data-open-modal]').click();
  return field;
}

/** Opens the dialog and searches for a word with more than one page of results. */
async function search(page: Page): Promise<Locator> {
  const field = await openSearch(page);
  await field.fill('diagram');
  await expect(page.locator('.pagefind-ui__result').first()).toBeVisible();
  return field;
}

for (const { name, viewport } of [
  { name: 'a desktop', viewport: { width: 1280, height: 800 } },
  { name: 'a phone', viewport: { width: 375, height: 812 } },
]) {
  test(`the field stays put and "Load more" reaches both edges on ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const field = await search(page);
    const more = page.locator('.pagefind-ui__button');
    const results = page.locator('.pagefind-ui__result');
    const before = await boxOf(field);
    const count = await results.count();

    await more.scrollIntoViewIfNeeded();
    expect(await boxOf(field)).toEqual(before);

    const row = await boxOf(more);
    expect(row.x).toBeCloseTo((await boxOf(page.locator('.dialog-frame'))).x, 0);
    // Less a scrollbar, where one takes up room.
    const width = await page.locator('.pagefind-ui__drawer').evaluate((el) => el.clientWidth);
    expect(row.width).toBeCloseTo(width, 0);

    // Its tint shows on the dialog's own color.
    const color = (locator: Locator) =>
      locator.evaluate((el) => getComputedStyle(el).backgroundColor);
    const rest = await color(more);
    await more.hover();
    await expect.poll(() => color(more)).not.toBe(rest);
    await expect(more).not.toHaveCSS(
      'background-color',
      await color(page.locator('site-search dialog')),
    );

    await more.click();
    await expect.poll(() => results.count()).toBeGreaterThan(count);
  });
}

test('the dialog is as tall while it searches as with its results', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // Hold the index back, to look at the dialog while the search runs.
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/pagefind/index/**', async (route) => {
    await held;
    await route.continue();
  });
  const field = await openSearch(page);
  await field.fill('diagram');
  await expect(page.locator('.pagefind-ui__message')).toContainText('Searching');
  const dialog = page.locator('site-search dialog');
  const { height } = await boxOf(dialog);
  release();
  await expect(page.locator('.pagefind-ui__button')).toBeVisible();
  expect((await boxOf(dialog)).height).toBe(height);
});

test('matched words are highlighted in the results', async ({ page }) => {
  await search(page);
  const mark = page.locator('.pagefind-ui__result-excerpt mark').first();
  await expect(mark).toBeVisible();
  await expect(mark).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('on a phone, clear and Cancel do not overlap', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await search(page);
  const clear = await boxOf(page.locator('.pagefind-ui__search-clear'));
  const cancel = await boxOf(page.locator('button[data-close-modal]'));
  expect(clear.x + clear.width).toBeLessThanOrEqual(cancel.x);
});

test('pages to start from show until something is typed', async ({ page }) => {
  const field = await openSearch(page);
  const start = page.getByRole('navigation', { name: 'Start here' });
  await expect(start).toBeVisible();
  // Straight from the field to the list: the clear button is not there yet.
  await expect(field).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(start.getByRole('link').first()).toBeFocused();

  const links = await start.getByRole('link').all();
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const href = (await link.getAttribute('href')) ?? '';
    expect((await page.request.get(href)).status(), href).toBe(200);
  }

  await field.fill('diagram');
  await expect(page.locator('.pagefind-ui__result').first()).toBeVisible();
  await expect(start).toBeHidden();
  await page.locator('.pagefind-ui__search-clear').click();
  await expect(start).toBeVisible();

  await start.getByRole('link', { name: 'Customizing' }).click();
  await expect(page).toHaveURL('/customizing/');
});

test('the pages to start from stay below the field in a short window', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 340 });
  const field = await openSearch(page);
  const { y, height } = await boxOf(field);
  const start = await boxOf(page.locator('.search-start'));
  expect(start.y).toBeGreaterThanOrEqual(y + height);
});

for (const theme of ['light', 'dark'] as const) {
  test(`axe finds no accessibility violations in the dialog, ${theme} theme`, async ({ page }) => {
    await page.addInitScript((saved) => localStorage.setItem('starlight-theme', saved), theme);
    await search(page);
    const axe = () =>
      new AxeBuilder({ page })
        .include('site-search dialog')
        // Pagefind names its field with a title and a placeholder only.
        .disableRules(['label-title-only'])
        .analyze();
    expect((await axe()).violations).toEqual([]);
    // And before a search.
    await page.locator('.pagefind-ui__search-clear').click();
    await expect(page.locator('.search-start')).toBeVisible();
    expect((await axe()).violations).toEqual([]);
  });
}
