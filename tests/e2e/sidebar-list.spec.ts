import { expect, type Locator, test } from '@playwright/test';

// The sidebar's list is rows from edge to edge, to match the header's boxes
// (src/styles/sidebar.css).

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

// A page in a section, and one with a link of its own between the sections, if there is one.
for (const [name, link] of [
  ['a page in a section', '> li > details a'],
  ['a page beside the sections', '> li > a'],
] as const) {
  for (const width of [800, 1280]) {
    test(`rows run from edge to edge and start under the wordmark on ${name} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/getting-started/');
      const target = page.locator('.sidebar-content .top-level').locator(link).first();
      test.skip((await target.count()) === 0, 'the sidebar has no such link');
      await page.goto((await target.getAttribute('href'))!);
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
  const section = page.locator('.sidebar-content .top-level > li:has(> details)').last();
  const links = section.locator('a');
  await pane.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  const title = await boxOf(section.locator('summary'));
  expect(title.y).toBe((await boxOf(pane)).y);

  // Back up to a link that has scrolled away.
  await links.last().focus();
  for (let i = (await links.count()) - 2; i >= 0; i--) {
    await page.keyboard.press('Shift+Tab');
    await expect(links.nth(i)).toBeFocused();
    const above = await boxOf(section.locator('summary'));
    expect((await boxOf(links.nth(i))).y, `link ${i}`).toBeGreaterThanOrEqual(
      above.y + above.height,
    );
  }
});

for (const width of [375, 1280]) {
  test(`groups inside a section step in, and their arrows stay in line, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/getting-started/');
    if (width < 800) await page.locator('button[popovertarget="starlight__sidebar"]').click();
    // The demo has none, so this puts a copy of a section inside it, three deep, as Starlight
    // would draw them.
    await page.evaluate(() => {
      const section = document.querySelector('.sidebar-content .top-level > li:has(> details)')!;
      const copy = section.cloneNode(true);
      let list = section.querySelector('ul')!;
      for (let depth = 0; depth < 3; depth++) {
        const group = copy.cloneNode(true) as Element;
        list.append(group);
        list = group.querySelector('ul')!;
      }
    });
    const start = async (row: Locator) => (await boxOf(row.locator('span').first())).x;
    const size = (row: Locator) => row.evaluate((el) => getComputedStyle(el).fontSize);
    let group = page.locator('.sidebar-content .top-level > li > details').first();
    const arrow = (await boxOf(group.locator('> summary svg'))).x;
    for (let depth = 0; depth < 3; depth++) {
      const link = group.locator('> ul > li > a').first();
      const inner = group.locator('> ul > li > details');
      const innerLink = inner.locator('> ul > li > a').first();
      expect(await start(inner.locator('> summary'))).toBeCloseTo(await start(link), 0);
      expect(await start(innerLink)).toBeCloseTo((await start(link)) + 16, 0);
      expect((await boxOf(inner.locator('> summary svg'))).x).toBeCloseTo(arrow, 0);
      expect(await size(inner.locator('> summary .large'))).toBe(await size(link));
      group = inner;
    }
  });
}

test('a badge stays on one line beside a label that wraps', async ({ page }) => {
  await page.goto('/getting-started/');
  // A `badge` on a link beside the sections
  const badge = await page.evaluate(() => {
    const list = document.querySelector('.sidebar-content .top-level')!;
    const item = document.createElement('li');
    const link = list.querySelector('a:not([aria-current])')!.cloneNode(true) as Element;
    link.querySelector('span')!.textContent = 'A label long enough to run on to a second line';
    const tag = document.createElement('span');
    tag.className = 'sl-badge';
    tag.textContent = 'New';
    link.append(tag);
    item.append(link);
    list.append(item);
    const { width, height } = tag.getBoundingClientRect();
    return { width, height };
  });
  expect(badge.width).toBeGreaterThan(badge.height);
});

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
    // No row shows beside the pinned bottom row, which is in a wrapper on pages with a sidebar.
    const bottom = await boxOf(
      page.locator(
        ':popover-open :is(.sidebar-content > :has(> .mobile-preferences), .menu-content > .mobile-preferences)',
      ),
    );
    expect(bottom.x).toBe(0);
    expect(bottom.width).toBeCloseTo(await endOf(page.locator(':popover-open')), 0);
  });
}
