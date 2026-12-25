import { expect, type Page, test } from '@playwright/test';

// The theme switch's icon (src/components/ThemeSelect.astro) is one drawing, whose disc is smaller
// as the sun than as the moon. At rest it is the theme's own icon, in the button's grey. Under the
// pointer it is the other theme's, in color.

const DOCS = '/getting-started/';
const DISC = { sun: '6px', moon: '9px' };
const COLOR = { sun: 'var(--logo-amber)', moon: 'var(--sl-color-text-accent)' };

/** What a color from the stylesheets computes to in the current theme. */
function computed(page: Page, color: string): Promise<string> {
  return page.evaluate((value) => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.color = value;
    const result = getComputedStyle(probe).color;
    probe.remove();
    return result;
  }, color);
}

for (const [theme, own, other] of [
  ['light', 'sun', 'moon'],
  ['dark', 'moon', 'sun'],
] as const) {
  test(`the theme switch shows the other theme's icon under the pointer, ${theme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.goto(DOCS);
    const grey = 'var(--sl-color-gray-2)';
    const button = page.locator('header theme-toggle button');
    const icon = button.locator('svg');
    const disc = icon.locator('.disc');
    await expect(disc).toHaveCSS('r', DISC[own]);
    await expect(icon).toHaveCSS('color', await computed(page, grey));

    await button.hover();
    await expect(disc).toHaveCSS('r', DISC[other]);
    await expect(icon).toHaveCSS('color', await computed(page, COLOR[other]));

    // A click makes that icon the new theme's own, so it goes grey and stays, however the pointer
    // moves on the button, until the pointer has left and come back.
    await button.click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme);
    await expect(icon).toHaveCSS('color', await computed(page, grey));
    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2 + 3, box.y + box.height / 2, { steps: 3 });
    await expect(button).not.toHaveAttribute('data-preview');
    await expect(disc).toHaveCSS('r', DISC[other]);
    await expect(icon).toHaveCSS('color', await computed(page, grey));

    await page.locator('h1').hover();
    await button.hover();
    await expect(disc).toHaveCSS('r', DISC[own]);
    await expect(icon).toHaveCSS('color', await computed(page, COLOR[own]));
  });
}

test('with reduced motion the icon changes with no transition', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(DOCS);
  const button = page.locator('header theme-toggle button');
  await button.hover();
  await expect(button.locator('.disc')).toHaveCSS('r', DISC.moon);
  const moving = await button.evaluate(
    (el) =>
      [el, ...el.querySelectorAll('svg, svg *')].filter(
        (part) => getComputedStyle(part).transitionDuration !== '0s',
      ).length,
  );
  expect(moving).toBe(0);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 812 } });

  test("a tap flips the theme and never shows the other theme's icon", async ({ page }) => {
    await page.goto(DOCS);
    await page.getByRole('button', { name: 'Menu' }).click();
    const button = page.locator('.mobile-preferences theme-toggle button');
    // Every change of `data-preview`, since a tap would set it only until its click.
    const previews = await button.evaluateHandle((el) => {
      const seen: MutationRecord[] = [];
      new MutationObserver((records) => seen.push(...records)).observe(el, {
        attributeFilter: ['data-preview'],
      });
      return seen;
    });
    await button.tap();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(button.locator('.disc')).toHaveCSS('r', DISC.moon);
    expect(await previews.evaluate((seen) => seen.length)).toBe(0);
  });
});
