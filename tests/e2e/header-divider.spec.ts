import { expect, type Page, test } from '@playwright/test';

// The header's boxes (src/styles/header.css). On pages with a sidebar, the sidebar's edge carries on
// up through the header, and the logo has to fit beside it.

const DOCS = '/getting-started/';
/** The boxes on the right: each link, then the theme switch. */
const BOXES = 'header .right-group :is(.social-icons > a, [role="switch"])';

/** Leaves one social link: with three or more, narrower windows get tighter boxes. */
function oneSocialLink(page: Page) {
  return page.evaluate(() => {
    for (const link of [...document.querySelectorAll('header .social-icons > [rel~="me"]')].slice(
      1,
    ))
      link.remove();
  });
}

/** The divider's horizontal position, or null where the header has none. */
function dividerX(page: Page): Promise<number | null> {
  return page.evaluate(() => {
    const header = document.querySelector('header.header');
    if (!header) throw new Error('no header');
    const style = getComputedStyle(header, '::before');
    return style.content === 'none' ? null : parseFloat(style.left);
  });
}

for (const width of [800, 1280]) {
  test(`the divider meets the sidebar and clears the logo at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    const sidebar = await page.locator('.sidebar-pane').boundingBox();
    const logo = await page.locator('header .site-title').boundingBox();
    const search = await page.locator('header button[data-open-modal]').boundingBox();
    if (!sidebar || !logo || !search) throw new Error('header or sidebar not drawn');
    const x = await dividerX(page);
    expect(x).toBe(sidebar.x + sidebar.width - 1);
    expect(logo.x + logo.width).toBeLessThan(sidebar.width - 8);
    expect(Math.abs(search.x - (sidebar.x + sidebar.width))).toBeLessThan(1);
  });
}

test('there is no divider without a sidebar beside the page', async ({ page }) => {
  for (const path of ['/', '/no-such-page/']) {
    await page.goto(path);
    expect(await dividerX(page), path).toBeNull();
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(DOCS);
  expect(await dividerX(page)).toBeNull();
});

for (const width of [1152, 1280, 1920]) {
  test(`the header divides as the page does at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    await oneSocialLink(page);
    const text = await page.locator('.sl-markdown-content').boundingBox();
    const last = await page.locator('header .social-icons > a svg').last().boundingBox();
    const box = await page.locator('header theme-toggle').boundingBox();
    const toc = await page.locator('.right-sidebar').boundingBox();
    const button = await page.locator('header theme-toggle button').boundingBox();
    const icon = await page.locator('header theme-toggle svg').first().boundingBox();
    const heading = await page.locator('.right-sidebar h2').boundingBox();
    if (!text || !last || !box || !toc || !button || !icon || !heading)
      throw new Error('header or page not drawn');
    expect(Math.abs(last.x + last.width - (text.x + text.width))).toBeLessThan(1);
    // Only the icon and the padding around it can be pressed, not the whole column's width.
    expect(button.x).toBeCloseTo(box.x + 1, 0);
    expect(button.width).toBeCloseTo(icon.width + 2 * (icon.x - button.x), 0);
    expect(button.width).toBeLessThan(80);
    expect(Math.abs(icon.x - heading.x)).toBeLessThanOrEqual(3);
    expect(Math.abs(box.x - toc.x)).toBeLessThan(1);
    expect(Math.abs(box.x + box.width - width)).toBeLessThan(1);

    // The header is a size container; the search dialog inside it still fills the window.
    await page.locator('header button[data-open-modal]').click();
    const dialog = await page.locator('header dialog').boundingBox();
    expect(dialog?.y).toBeGreaterThan(0);
    expect(Math.abs((dialog?.x ?? 0) + (dialog?.width ?? 0) / 2 - width / 2)).toBeLessThan(10);
  });
}

for (const width of [800, 1152, 1280, 1920]) {
  test(`search fills the header up to the links, from the text's edge, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    const search = page.locator('header button[data-open-modal]');
    const box = await search.boundingBox();
    const icon = await search.locator('svg').first().boundingBox();
    const text = await page.locator('.sl-markdown-content').boundingBox();
    const links = await page.locator('header .right-group').boundingBox();
    const header = await page.locator('header.header').boundingBox();
    if (!box || !icon || !text || !links || !header) throw new Error('header or page not drawn');
    expect(Math.abs(icon.x - text.x)).toBeLessThan(1);
    expect(Math.abs(box.x + box.width - links.x)).toBeLessThan(1);
    expect(box.y).toBe(0);
    expect(box.height).toBe(header.height - 1);

    // The far end opens search too, not just the label.
    await page.mouse.click(box.x + box.width - 8, box.y + box.height / 2);
    await expect(page.locator('header dialog')).toBeVisible();
  });
}

// Starlight centers the text only from 72rem (1152px) up. Below that theme.css does, and the header
// and the "On this page" bar follow it. The widths are on both sides of where the text gets to its
// full width, with and without the sidebar.
for (const path of [DOCS, '/']) {
  test(`the text is centered at every width (${path})`, async ({ page }) => {
    await page.goto(path);
    // A script writes the section being read into the bar.
    if (path !== '/')
      await expect(page.locator('mobile-starlight-toc .display-current')).not.toBeEmpty();
    for (const width of [375, 740, 776, 799, 800, 1000, 1100, 1130, 1151]) {
      await page.setViewportSize({ width, height: 900 });
      const gaps = await page.evaluate(() => {
        const box = (selector: string) => {
          const rect = [...document.querySelectorAll(selector)]
            .map((el) => el.getBoundingClientRect())
            .find(({ width }) => width > 0);
          if (!rect) throw new Error(`${selector} not drawn`);
          return rect;
        };
        const pane = box('.main-pane');
        const text = box('.sl-markdown-content');
        const hasBar = document.querySelector('mobile-starlight-toc') !== null;
        return {
          left: text.left - pane.left,
          right: pane.right - text.right,
          bar: hasBar ? box('mobile-starlight-toc .display-current').left - text.left : 0,
          search: box('header button[data-open-modal] svg').left - text.left,
        };
      });
      expect(Math.abs(gaps.left - gaps.right), `${width}px`).toBeLessThanOrEqual(1);
      expect(Math.abs(gaps.bar), `"On this page" bar, ${width}px`).toBeLessThanOrEqual(1);
      // On a phone, and on a page with no sidebar, search is not over the text.
      if (width >= 800 && path !== '/') {
        expect(Math.abs(gaps.search), `search, ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });
}

for (const width of [800, 1280]) {
  test(`each hover tint sits evenly around what is in it at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    for (const target of await page.locator(BOXES).all()) {
      // Over "On this page" the theme switch is as wide as the column.
      if (width >= 1152 && (await target.getAttribute('role')) === 'switch') continue;
      const [start, end] = await target.evaluate((el) => {
        const { left, right } = el.getBoundingClientRect();
        // Its icon and its own text; the screen reader's label is in a <span>.
        const drawn = [...el.childNodes].flatMap((node) => {
          if (!(node instanceof SVGElement || node instanceof Text)) return [];
          const range = document.createRange();
          range.selectNode(node);
          return [...range.getClientRects()].filter((r) => r.width > 0);
        });
        return [
          Math.min(...drawn.map((r) => r.left)) - left,
          right - Math.max(...drawn.map((r) => r.right)),
        ];
      });
      expect(Math.abs(start - end), `${target.toString()}: ${start} and ${end}`).toBeLessThan(2);
    }
  });
}

for (const theme of ['dark', 'light']) {
  test(`everything to press in the header shares one look at rest and hovered, ${theme} theme`, async ({
    page,
  }) => {
    await page.addInitScript((t) => localStorage.setItem('starlight-theme', t), theme);
    await page.goto(DOCS);
    const rest = new Set<string>();
    const hovered = new Set<string>();
    const filled = new Set<string>();
    const all = page.locator(`header button[data-open-modal], ${BOXES}`);
    for (const target of await all.all()) {
      const look = () =>
        target.evaluate(async (el) => {
          await Promise.all(el.getAnimations().map((a) => a.finished));
          const { color, backgroundColor } = getComputedStyle(el);
          return { color, backgroundColor };
        });
      await page.locator('h1').hover();
      const still = await look();
      rest.add(still.color);
      expect(still.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      await target.hover();
      const { color, backgroundColor } = await look();
      // The theme switch has only its icon change (theme-switch.spec.ts).
      if ((await target.getAttribute('role')) === 'switch') {
        expect(color).toBe(still.color);
        expect(backgroundColor).toBe('rgba(0, 0, 0, 0)');
        continue;
      }
      hovered.add(color);
      filled.add(backgroundColor);
    }
    expect([...rest]).toHaveLength(1);
    expect([...hovered]).toHaveLength(1);
    expect([...hovered]).not.toEqual([...rest]);
    expect([...filled]).toHaveLength(1);
    expect([...filled]).not.toContain('rgba(0, 0, 0, 0)');
  });
}

test("the header's links and theme box fill its height and reach the window's edge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 800 });
  for (const path of ['/', DOCS]) {
    await page.goto(path);
    const header = await page.locator('header.header').boundingBox();
    for (const target of await page.locator(BOXES).all()) {
      const box = await target.boundingBox();
      expect(box?.y, `${path} ${target.toString()}`).toBe(0);
      expect(box?.height, `${path} ${target.toString()}`).toBe((header?.height ?? 0) - 1);
    }
    const boxes = await page.locator('header .right-group').boundingBox();
    expect((boxes?.x ?? 0) + (boxes?.width ?? 0), path).toBe(800);
  }
});

test('the header keeps its spacing at every width', async ({ page }) => {
  for (const path of ['/', '/getting-started/']) {
    await page.goto(path);
    await oneSocialLink(page);
    for (let width = 800; width <= 1312; width += 32) {
      await page.setViewportSize({ width, height: 600 });
      const link = page.locator('header .right-group .social-icons a').first();
      await expect(link, `${path} at ${width}px`).toHaveCSS('padding-inline-start', '24px');
      const shortcut = await page
        .locator('header button[data-open-modal] kbd')
        .first()
        .boundingBox();
      const box = await link.boundingBox();
      if (!shortcut || !box) throw new Error('header not drawn');
      // The key is at the far end of search's box, with the box's padding after it.
      expect(box.x - (shortcut.x + shortcut.width), `${path} at ${width}px`).toBeGreaterThanOrEqual(
        16,
      );
    }
  }
});

// What a site made from this template may change. The demo uses none of these, so each test makes
// the change in the drawn page, as Starlight's own markup would have it.
const header = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const { left, right } = document.querySelector(selector)!.getBoundingClientRect();
      return { left, right };
    };
    return {
      search: box('header button[data-open-modal]'),
      searchIcon: box('header button[data-open-modal] svg'),
      links: box('header .right-group .social-icons'),
      last: box('header .right-group > :nth-last-child(1 of :not(script))'),
      text: box('.sl-markdown-content'),
      sidebar: box('.sidebar-pane'),
    };
  });

for (const width of [800, 1100, 1152, 1280, 1920]) {
  test(`search still fills the header without "On this page" at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    // `tableOfContents: false`
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-has-toc');
      document.querySelector('.right-sidebar-container')?.remove();
    });
    const { search, searchIcon, links, text, sidebar } = await header(page);
    expect(search.left).toBeCloseTo(sidebar.right, 0);
    expect(search.right).toBeCloseTo(links.left, 0);
    expect(searchIcon.left).toBeCloseTo(text.left, 0);
  });
}

for (const width of [800, 1152, 1280]) {
  test(`Starlight's own theme menu gets the theme switch's box at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    await oneSocialLink(page);
    const before = await header(page);
    // `ThemeSelect` removed from `components`
    await page.evaluate(() => {
      const menu = document.createElement('starlight-theme-select');
      menu.innerHTML = '<label><select style="width: 87px"><option>Auto</option></select></label>';
      document.querySelector('header theme-toggle')!.replaceWith(menu);
    });
    const menu = page.locator('header starlight-theme-select');
    await expect(menu).toHaveCSS('border-inline-start-width', '1px');
    // Over "On this page" its icon is where the theme switch's is: 2px less.
    await expect(menu).toHaveCSS('padding-inline-start', width >= 1152 ? '22px' : '24px');
    const after = await header(page);
    expect(after.last.right).toBeCloseTo(width, 0);
    // Beside "On this page" the links still end where the text does.
    if (width >= 1152) expect(after.links.right).toBeCloseTo(before.links.right, 0);
  });
}

for (const width of [800, 900, 1100, 1280]) {
  test(`both of Starlight's menus fit in the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(DOCS);
    await oneSocialLink(page);
    // `ThemeSelect` removed from `components`, and `locales` set
    await page.evaluate(() => {
      const menu = (tag: string, menuWidth: string) => {
        const el = document.createElement(tag);
        el.innerHTML = `<label><select style="width: ${menuWidth}"></select></label>`;
        return el;
      };
      document
        .querySelector('header theme-toggle')!
        .replaceWith(menu('starlight-theme-select', '87px'), menu('starlight-lang-select', '98px'));
    });
    const { search, searchIcon, last } = await header(page);
    expect(last.right).toBeCloseTo(width, 0);
    expect(search.right - searchIcon.left).toBeGreaterThan(80);
  });
}

for (const width of [800, 1000, 1152, 1280, 1312]) {
  test(`up to four social links fit in the header at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', DOCS]) {
      await page.goto(path);
      for (const count of [2, 3, 4]) {
        // `social` with that many links
        await page.evaluate((n) => {
          const links = document.querySelector('header .right-group .social-icons')!;
          const own = [...links.querySelectorAll(':scope > [rel~="me"]')];
          for (let i = own.length; i < n; i++) links.append(own[0]!.cloneNode(true));
        }, count);
        const boxes = await page.evaluate(() => {
          const box = (selector: string) =>
            document.querySelector(selector)!.getBoundingClientRect();
          const search = document.querySelector('header button[data-open-modal]')!;
          const label = [...search.children].filter((el) => el.getClientRects().length > 0).at(-1)!;
          return {
            label: label.getBoundingClientRect().right,
            links: box('header .right-group').left,
            theme: box('header .right-group > :nth-last-child(1 of :not(script))'),
            toc: document.querySelector('.right-sidebar')?.getBoundingClientRect(),
          };
        });
        const name = `${count} links on ${path}`;
        expect(boxes.label, name).toBeLessThan(boxes.links);
        expect(boxes.theme.right, name).toBeCloseTo(width, 0);
        if (width >= 1152 && boxes.toc)
          expect(boxes.theme.left, name).toBeCloseTo(boxes.toc.left, 0);
      }
    }
  });
}

test('a title wider than the sidebar still leads home', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 800 });
  await page.goto(DOCS);
  // `SiteTitle` removed from `components`, and a long `title`
  await page.locator('header .site-title').evaluate((title) => {
    title.textContent = 'Acme Internal Platform Documentation';
  });
  const title = await page.locator('header .site-title').boundingBox();
  if (!title) throw new Error('title not drawn');
  expect(title.x + title.width).toBeGreaterThan(300);
  await page.mouse.click(title.x + title.width - 4, title.y + title.height / 2);
  await expect(page).toHaveURL('/');
});

test('on the home page, search is a box as wide as a field, not the whole header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  const search = await page.locator('header button[data-open-modal]').boundingBox();
  const title = await page.locator('header .site-title').boundingBox();
  const links = await page.locator('header .right-group').boundingBox();
  if (!search || !title || !links) throw new Error('header not drawn');
  expect(search.width).toBe(384);
  // Clear of the wordmark, and well short of the links.
  expect(search.x - (title.x + title.width)).toBe(32);
  expect(links.x - (search.x + search.width)).toBeGreaterThan(100);
});
