import { describe, expect, it } from 'vitest';
import { builtPages, readBuilt } from './helpers.mjs';

describe('links to other sites', () => {
  it.each(builtPages())('open in a new tab on %s', (page) => {
    const html = readBuilt(page);
    for (const [tag, href] of html.matchAll(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>/g)) {
      // The site's own pages, and Starlight's social icons, which link your own repo.
      if (
        new URL(href).host === 'merfolk-starlight-starter.jasonworden.com' ||
        /rel="me"/.test(tag)
      )
        continue;
      expect(tag, href).toMatch(/target="_blank"/);
      expect(tag, href).toMatch(/rel="[^"]*\bnoopener\b/);
    }
  });
});
