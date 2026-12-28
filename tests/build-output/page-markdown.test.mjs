import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { builtPages, mermaidFences, readBuilt } from './helpers.mjs';

const SITE = 'https://merfolk-starlight-starter.jasonworden.com';
const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

/** The pages with a Markdown version: every one but the home page and the 404 page. */
const pages = builtPages()
  .filter((page) => page !== 'index.html' && page !== '404.html')
  .map((page) => ({ page, markdown: page.replace(/\/index\.html$/, '.md') }));

describe('Markdown versions', () => {
  it('has one for every page but the home page and the 404 page', () => {
    const built = fs
      .readdirSync(dist, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.md'))
      .sort();
    expect(built).toEqual(pages.map(({ markdown }) => markdown).sort());
  });

  it('is linked from the head of its page and from the boxes under the title', () => {
    for (const { page, markdown } of pages) {
      const html = readBuilt(page);
      expect(html, page).toContain(
        `<link rel="alternate" type="text/markdown" href="${SITE}/${markdown}"`,
      );
      expect(html, page).toMatch(new RegExp(`<page-actions[^>]* data-href="/${markdown}"`));
    }
    for (const page of ['index.html', '404.html']) {
      expect(readBuilt(page), page).not.toMatch(/<page-actions|text\/markdown/);
    }
  });

  it('opens with the title and the description', () => {
    expect(readBuilt('ai-tools.md')).toMatch(
      /^# Use with AI tools\n\n> The plain-text copies .+\n\n/,
    );
  });

  it('keeps each diagram as its mermaid source', () => {
    const source = fs.readFileSync(path.join(dist, '../src/content/docs/gallery.md'), 'utf8');
    expect(mermaidFences(readBuilt('gallery.md'))).toEqual(mermaidFences(source));
  });

  it('leaves out the imports of an MDX page, but not of its code examples', () => {
    const line = "import { MermaidDiagram } from '@merfolk-js/starlight-mermaid/components';";
    expect(readBuilt('writing-diagrams.md').split(line)).toHaveLength(2);
    expect(readBuilt('style-guide/components.md')).not.toMatch(/^import /m);
  });

  it('makes links to this site absolute, and each leads to a built file', () => {
    // From a page one folder down, where `../` depends on the page's own address.
    expect(readBuilt('style-guide/markdown.md')).toContain(`[overview](${SITE}/style-guide/)`);
    for (const { markdown } of pages) {
      const text = readBuilt(markdown).replace(/^(`{3,}).*\n[\s\S]*?^\1/gm, '');
      expect(text, markdown).not.toMatch(/\]\((?:\.|\/|#)/);
      for (const [, address] of text.matchAll(
        /\]\((https:\/\/merfolk-starlight-starter[^)\s]*)/g,
      )) {
        const { pathname } = new URL(address);
        const file = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
        expect(fs.existsSync(path.join(dist, file)), `${markdown}: ${address}`).toBe(true);
      }
    }
  });
});
