import { expect, test } from '@playwright/test';
import { roseTeal } from '@merfolk-js/starlight-mermaid/palettes';
import { collectErrors, expectDiagramsDrawn, hexToRgb } from './helpers';

test('every gallery diagram is drawn as an SVG without a console error', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/gallery/');
  expect(await expectDiagramsDrawn(page)).toBe(26);
  expect(errors).toEqual([]);
});

test('the MDX page draws its fence and its MermaidDiagram component', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/writing-diagrams/');
  expect(await expectDiagramsDrawn(page)).toBe(2);
  expect(errors).toEqual([]);
});

test("the header's theme switch draws the diagrams again in the dark palette", async ({ page }) => {
  await page.goto('/');
  await expectDiagramsDrawn(page);

  // The fill of the home page flowchart's first node, as the browser paints it.
  const nodeFill = () =>
    page
      .locator('pre.mermaid > svg .node')
      .first()
      .locator('rect, path, polygon')
      .first()
      .evaluate((shape) => getComputedStyle(shape).fill);
  expect(await nodeFill()).toBe(hexToRgb(roseTeal.light.node));

  await page.getByRole('switch', { name: 'Dark theme' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(nodeFill).toBe(hexToRgb(roseTeal.dark.node));
  await expectDiagramsDrawn(page);
});

test('a diagram in a tab that starts hidden is drawn at full size once its tab is opened', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto('/');
  expect(await expectDiagramsDrawn(page)).toBe(3);

  const sequence = page.locator('pre.mermaid > svg[aria-roledescription="sequence"]');
  await expect(sequence).toBeHidden();
  await page.getByRole('tab', { name: 'Sequence' }).click();
  await expect(sequence).toBeVisible();
  const box = await sequence.boundingBox();
  expect(box?.width).toBeGreaterThan(300);
  expect(box?.height).toBeGreaterThan(150);
  expect(errors).toEqual([]);
});

test('the theme switch flips the theme, says so to assistive tech and is remembered', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/deploying/');
  const html = page.locator('html');
  const toggle = page.getByRole('switch', { name: 'Dark theme' }).first();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');

  // The choice outlasts the page, and wins over the system's setting.
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-checked', 'true');

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('without a saved choice the theme follows the system setting as it changes', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/deploying/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test("the style guide's tab diagram is drawn at full size once its tab is opened", async ({
  page,
}) => {
  const errors = collectErrors(page);
  await page.goto('/style-guide/diagrams/');
  expect(await expectDiagramsDrawn(page)).toBe(3);

  const diagram = page.locator('starlight-tabs pre.mermaid > svg');
  await expect(diagram).toBeHidden();
  await page.getByRole('tab', { name: 'Diagram' }).click();
  await expect(diagram).toBeVisible();
  const box = await diagram.boundingBox();
  expect(box?.width).toBeGreaterThan(200);
  expect(errors).toEqual([]);
});
