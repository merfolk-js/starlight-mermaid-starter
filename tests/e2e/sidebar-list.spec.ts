import { expect, type Locator, test } from '@playwright/test';

// The sidebar's list is rows from edge to edge, to match the header's boxes
// (src/styles/theme.css).

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`${locator.toString()} not drawn`);
  return box;
}

/** Where the rows end: the pane's edge, or its scrollbar where one takes up room. */
function endOf(pane: Locator) {
  return pane.evaluate((el) => {
    const bar = el.scrollHeight > el.clientHeight;
    const line = Number.parseFloat(getComputedStyle(el).borderInlineEndWidth);
    const { left, right } = el.getBoundingClientRect();
    return bar ? left + el.clientWidth : right - line;
  });
}

// `gallery` is a link of its own between two sections.
for (const path of ['/getting-started/', '/gallery/']) {
  for (const width of [800, 1280]) {
    test(`rows run from edge to edge and start under the wordmark on ${path} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const wordmark = await boxOf(page.locator('header .site-title'));
      const pane = await boxOf(page.locator('.sidebar-pane'));
      const end = await endOf(page.locator('.sidebar-pane'));
      const list = page.locator('.sidebar-content .top-level').first();
      const current = list.locator('[aria-current="page"]');
      const title = list.locator('> li > details > summary').first();
      for (const row of [current, title]) {
        const box = await boxOf(row);
        expect(box.x).toBe(pane.x);
        expect(box.x + box.width).toBeCloseTo(end, 0);
        const label = await boxOf(row.locator('span').first());
        expect(Math.abs(label.x - wordmark.x)).toBeLessThan(1);
      }
      // The first one starts right under the header.
      expect((await boxOf(title)).y).toBe(pane.y);
      expect((await boxOf(title)).height).toBeGreaterThanOrEqual(44);
      await expect(current).toHaveCSS('border-inline-start-width', '3px');
    });
  }
}

test("a section's title stays in view, and a focused link is not left under it", async ({
  page,
}) => {
  // Too short for the last section, so that its title has to stick.
  await page.setViewportSize({ width: 1280, height: 240 });
  await page.goto('/getting-started/');
  const pane = page.locator('.sidebar-pane');
  const section = page.locator('.sidebar-content .top-level > li').last();
  const links = section.locator('a');
  await pane.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const title = await boxOf(section.locator('summary'));
  expect(title.y).toBe((await boxOf(pane)).y);

  // Back up to a link that has scrolled away.
  await links.last().focus();
  for (let i = (await links.count()) - 1; i > 0; i--) await page.keyboard.press('Shift+Tab');
  await expect(links.first()).toBeFocused();
  const link = await boxOf(links.first());
  const after = await boxOf(section.locator('summary'));
  expect(link.y).toBeGreaterThanOrEqual(after.y + after.height);
});

for (const width of [375, 1280]) {
  test(`a group inside a section steps in, and its arrow stays in line, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/getting-started/');
    if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
    // The demo has none, so this puts one section inside another, as Starlight would draw it.
    await page.evaluate(() => {
      const [first, , last] = document.querySelectorAll('.sidebar-content .top-level > li');
      first!.querySelector('ul')!.append(last!);
    });
    const outer = page.locator('.sidebar-content .top-level > li > details').first();
    const inner = outer.locator('details');
    const start = async (row: Locator) => (await boxOf(row.locator('span').first())).x;
    const link = outer.locator('> ul > li > a').first();
    expect(await start(inner.locator('summary'))).toBeCloseTo(await start(link), 0);
    expect(await start(inner.locator('a').first())).toBeCloseTo((await start(link)) + 16, 0);
    const arrows = [outer, inner].map((group) => boxOf(group.locator('> summary svg')));
    const [a, b] = await Promise.all(arrows);
    expect(b!.x).toBeCloseTo(a!.x, 0);
    const size = (row: Locator) => row.evaluate((el) => getComputedStyle(el).fontSize);
    expect(await size(inner.locator('.large'))).toBe(await size(link));
  });
}

for (const path of ['/', '/getting-started/']) {
  test(`on a phone the rows fill the menu's width, right under the header, on ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    await page.locator('button[popovertarget]').first().click();
    const title = await boxOf(page.locator(':popover-open .top-level summary').first());
    const header = await boxOf(page.locator('header.header').first());
    expect(title.x).toBe(0);
    expect(title.width).toBeCloseTo(await endOf(page.locator(':popover-open')), 0);
    expect(title.y).toBe(header.y + header.height);
  });
}
