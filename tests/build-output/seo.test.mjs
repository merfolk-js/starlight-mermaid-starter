import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { builtPages, readBuilt } from './helpers.mjs';

const SITE = 'https://merfolk-starlight-starter.jasonworden.com';
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

describe('link previews', () => {
  it('ships a 1200x630 share card', () => {
    const card = fs.readFileSync(path.join(dist, 'og-card.png'));
    // A PNG's IHDR holds its width and height at bytes 16 and 20.
    expect([card.readUInt32BE(16), card.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  it('links the card, with its size and alt text, from every page', () => {
    const missing = builtPages().filter((page) => {
      const html = readBuilt(page);
      return !(
        html.includes(`<meta property="og:image" content="${SITE}/og-card.png"`) &&
        html.includes('<meta property="og:image:width" content="1200"') &&
        html.includes('<meta property="og:image:height" content="630"') &&
        html.includes('<meta property="og:image:alt" content="')
      );
    });
    expect(missing).toEqual([]);
  });
});

describe('search engines', () => {
  it('gives the home page a title that does not repeat the site name', () => {
    expect(readBuilt('index.html')).toContain(
      '<title>Starlight Mermaid Starter: linted, zoomable Mermaid diagrams</title>',
    );
  });

  it('keeps the 404 page out of the index, with no canonical address', () => {
    const html = readBuilt('404.html');
    expect(html).toContain('<meta name="robots" content="noindex, follow"');
    expect(html).not.toContain('rel="canonical"');
    expect(html).not.toContain('property="og:url"');
  });

  it('marks no other page noindex', () => {
    const noindexed = builtPages().filter((page) => readBuilt(page).includes('name="robots"'));
    expect(noindexed).toEqual(['404.html']);
  });

  it("allows every crawler in robots.txt and names the sitemap's absolute address", () => {
    const robots = readBuilt('robots.txt');
    expect(robots).toMatch(/^User-agent: \*$/m);
    expect(robots).not.toMatch(/^Disallow: \/\s*$/m);
    expect(robots.split('\n')).toContain(`Sitemap: ${SITE}/sitemap-index.xml`);
  });
});

describe('icons', () => {
  /** A PNG's width and height, from its IHDR chunk at bytes 16 and 20. */
  const size = (data) => [data.readUInt32BE(16), data.readUInt32BE(20)];
  const read = (file) => fs.readFileSync(path.join(dist, file));

  it('links the ICO, the apple-touch icon and the manifest from every page', () => {
    const missing = builtPages().filter((page) => {
      const html = readBuilt(page);
      return !(
        html.includes('<link rel="shortcut icon" href="/favicon.svg" type="image/svg+xml"') &&
        html.includes('<link rel="icon" href="/favicon.ico" sizes="48x48"') &&
        html.includes('<link rel="apple-touch-icon" href="/apple-touch-icon.png"') &&
        html.includes('<link rel="manifest" href="/site.webmanifest"')
      );
    });
    expect(missing).toEqual([]);
  });

  it('packs 16, 32 and 48px images into favicon.ico', () => {
    const ico = read('favicon.ico');
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, i) => ico.readUInt8(6 + 16 * i));
    expect(sizes).toEqual([16, 32, 48]);
  });

  it('ships a 180px apple-touch icon', () => {
    expect(size(read('apple-touch-icon.png'))).toEqual([180, 180]);
  });

  it('ships every icon the manifest lists, at its stated size', () => {
    const manifest = JSON.parse(read('site.webmanifest').toString('utf8'));
    expect(manifest.icons.length).toBeGreaterThan(0);
    for (const icon of manifest.icons) {
      const [w, h] = icon.sizes.split('x').map(Number);
      expect(size(read(icon.src.slice(1))), icon.src).toEqual([w, h]);
    }
  });
});
