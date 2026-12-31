import { expect, test } from '@playwright/test';

// tests/build-output/links.test.mjs checks which links open in a new tab. This checks that a screen
// reader hears it, which theme.css does.

test('links to other sites say that they open in a new tab', async ({ page }) => {
  await page.goto('/style-guide/markdown/');
  const names = (part: string) =>
    page.locator(part).getByRole('link', { name: /\(opens in a new tab\)$/ });
  // The header's GitHub icon, a link in the text, and the credits and GitHub in the footer.
  await expect(names('header .social-icons')).toHaveAccessibleName('GitHub (opens in a new tab)');
  await expect(names('.sl-markdown-content')).not.toHaveCount(0);
  await expect(names('.site-footer')).toHaveCount(5);
  await expect(
    page.getByRole('link', { name: 'Getting started', exact: true }).first(),
  ).toBeVisible();
});
