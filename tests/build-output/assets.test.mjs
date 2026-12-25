import { describe, expect, it } from 'vitest';
import { roseTeal } from '@merfolk-js/astro-mermaid-kit/palettes';
import { builtPages, count, linkedCss, readBuilt } from './helpers.mjs';

describe('kit stylesheet and palette', () => {
  const css = linkedCss(readBuilt('gallery/index.html'));

  it('ships the kit stylesheet', () => {
    expect(css).toMatch(/pre\.mermaid\{[^}]*\}/);
    expect(css).toMatch(/\.mermaid-caption\{[^}]*color:var\(--mermaid-line\)/);
    // mermaid-lightbox's rules are inlined in the kit's stylesheet.
    expect(css).toMatch(/\.mermaid-lightbox/);
  });

  it("writes the rose-teal palette's light values on :root", () => {
    expect(css).toMatch(new RegExp(`:root\\{[^}]*--mermaid-node:${roseTeal.light.node}[;}]`, 'i'));
  });

  it("writes the dark values under Starlight's dark theme selector", () => {
    expect(css).toMatch(
      new RegExp(
        `html\\[data-theme=["']?dark["']?\\]\\{[^}]*--mermaid-node:${roseTeal.dark.node}[;}]`,
        'i',
      ),
    );
  });
});

// The kit's small runtime script is on every page, and it imports Mermaid only when it finds a
// diagram. A page without one must not ask for Mermaid or the lightbox itself.
describe.each(['deploying/index.html', '404.html'])('%s, a page without a diagram', (page) => {
  const html = readBuilt(page);

  it('has no diagram markup', () => {
    expect(count(html, /<pre class="mermaid"/g)).toBe(0);
    expect(count(html, /mermaid-figure|mermaid-enlarge|mermaid-source|mermaid-caption/g)).toBe(0);
  });

  it('loads no Mermaid or lightbox chunk', () => {
    const requests = [
      ...[...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map(([, src]) => src),
      ...[...html.matchAll(/<link\b[^>]*\srel="modulepreload"[^>]*\shref="([^"]+)"/g)].map(
        ([, href]) => href,
      ),
    ];
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.filter((url) => /mermaid|lightbox|elk|cytoscape|katex/i.test(url))).toEqual([]);
  });
});

it('builds every page', () => {
  expect(builtPages()).toEqual([
    '404.html',
    'ai-tools/index.html',
    'customizing/index.html',
    'deploying/index.html',
    'gallery/index.html',
    'getting-started/index.html',
    'index.html',
    'style-guide/code-blocks/index.html',
    'style-guide/components/index.html',
    'style-guide/diagrams/index.html',
    'style-guide/index.html',
    'style-guide/markdown/index.html',
    'writing-diagrams/index.html',
  ]);
});

describe('the site theme', () => {
  const html = readBuilt('index.html');

  it('draws the wordmark in the header and the footer of every page', () => {
    for (const page of builtPages()) {
      expect(count(readBuilt(page), /<a [^>]*class="site-title[^"]*"/g), page).toBe(2);
    }
    expect(html).toMatch(/<span class="sr-only"[^>]*>Starlight Mermaid Starter<\/span>/);
  });

  it('puts the one-button theme switch on every page', () => {
    for (const page of builtPages()) {
      const built = readBuilt(page);
      // In the header, and again in the mobile menu on a page that has a sidebar.
      expect(count(built, /<theme-toggle[ >]/g), page).toBeGreaterThanOrEqual(1);
      expect(count(built, /<starlight-theme-select/g), page).toBe(0);
    }
  });

  it('puts the footer on every page: the logo over the credits, and the links in columns', () => {
    for (const page of builtPages()) {
      const footer = /<div class="site-footer.*?<\/nav>/s.exec(readBuilt(page))?.[0] ?? '';
      const about = /<div class="footer-about.*?<\/div>/s.exec(footer)?.[0] ?? '';
      expect(count(about, /<a [^>]*class="site-title[^"]*"/g), page).toBe(1);
      const credits = [
        ...about.matchAll(
          /<a href="(https:\/\/[^"]+)" target="_blank" rel="noopener"[^>]*>([^<]+)<\/a>/g,
        ),
      ].map(([, , name]) => name);
      expect(credits, page).toEqual(['Starlight', 'Mermaid', 'mermaid-lint', 'astro-mermaid-kit']);

      // A column for each sidebar group, then the links outside a group and the social links.
      const nav = /<nav aria-label="Footer".*?<\/nav>/s.exec(footer)?.[0] ?? '';
      const headings = [...nav.matchAll(/<p id="footer-\d+"[^>]*>\s*([^<]+?)\s*<\/p>/g)].map(
        ([, heading]) => heading,
      );
      expect(headings, page).toEqual(['Guides', 'Style guide', 'More']);
      const links = [...nav.matchAll(/<a href="([^"]+)"[^>]*>\s*([^<]+?)\s*<\/a>/g)].map(
        ([, href, label]) => [label, href],
      );
      expect(links, page).toEqual([
        ['Getting started', '/getting-started/'],
        ['Writing diagrams', '/writing-diagrams/'],
        ['Customizing', '/customizing/'],
        ['Deploying', '/deploying/'],
        ['Use with AI tools', '/ai-tools/'],
        ['Overview', '/style-guide/'],
        ['Markdown', '/style-guide/markdown/'],
        ['Code blocks', '/style-guide/code-blocks/'],
        ['Components', '/style-guide/components/'],
        ['Diagrams', '/style-guide/diagrams/'],
        ['Diagram gallery', '/gallery/'],
        ['GitHub', 'https://github.com/merfolk-js/starlight-mermaid-starter'],
      ]);
      expect(nav, page).toMatch(
        /<a href="https:\/\/github\.com\/[^"]+" target="_blank" rel="noopener"[^>]*>\s*GitHub\s*<\/a>/,
      );
    }
    // The page being read is marked in its column.
    const docs = readBuilt('getting-started/index.html');
    const nav = /<nav aria-label="Footer".*?<\/nav>/s.exec(docs)?.[0] ?? '';
    expect(nav).toMatch(/<a href="\/getting-started\/" aria-current="page"[^>]*>/);
    expect(count(nav, /aria-current=/g)).toBe(1);
  });

  it("gives each theme switch's icon masks of its own", () => {
    // The switch is on a page twice, and with the same ids one copy would use the other's masks.
    for (const page of builtPages()) {
      const built = readBuilt(page);
      const ids = [...built.matchAll(/<mask id="(theme-[^"]+)"/g)].map(([, id]) => id);
      expect(ids, page).toHaveLength(2 * count(built, /<theme-toggle[ >]/g));
      expect(new Set(ids).size, page).toBe(ids.length);
    }
  });

  it("draws the home page's own hero, with the heading's two decorated words", () => {
    expect(count(html, /<h1 /g)).toBe(1);
    expect(html).toMatch(/<h1 [^>]*>[^<]*<span class="accent">linted<\/span>/);
    expect(html).toMatch(/<span class="zoom">zoomable<\/span>/);
  });

  it("sets the dark diagram page colour to the theme's dark page colour", () => {
    const css = linkedCss(html);
    const page = /--sl-color-black:\s*(#[0-9a-f]{6})/i.exec(css)?.[1];
    expect(page).toBeDefined();
    expect(css).toMatch(
      new RegExp(`html\\[data-theme=["']?dark["']?\\]\\{[^}]*--mermaid-page:${page}[;}]`, 'i'),
    );
  });
});

// Shiki's own Mermaid grammar leaves some diagram types in one colour; the kit's grammar adds
// them. A `mermaid` fence inside a Markdown or MDX code block needs the kit's `mermaidInMarkdown`.
describe('mermaid code', () => {
  /** Each code block on a built page: its language and how many colours its tokens use. */
  const codeBlocks = (page) =>
    [...readBuilt(page).matchAll(/<pre data-language="([^"]+)"><code>(.*?)<\/code><\/pre>/gs)].map(
      ([, language, code]) => ({
        page,
        language,
        nestsMermaid: /`{3,}<\/span>[^`]*mermaid|`{3,}mermaid/.test(
          code.replace(/<span[^>]*>/g, ''),
        ),
        colors: new Set([...code.matchAll(/--0:(#[0-9A-Fa-f]{6})/g)].map(([, color]) => color))
          .size,
      }),
    );
  const blocks = builtPages().flatMap(codeBlocks);

  it('is highlighted in more than one colour in every `mermaid` code block', () => {
    const mermaid = blocks.filter(({ language }) => language === 'mermaid');
    // The gallery's 26 source views, and the home page's and Writing diagrams' on top.
    expect(mermaid.length).toBeGreaterThan(26);
    expect(mermaid.filter(({ colors }) => colors < 2)).toEqual([]);
  });

  it('is highlighted in a `mermaid` fence inside a Markdown or MDX code block', () => {
    const nested = blocks.filter(
      ({ language, nestsMermaid }) => ['md', 'mdx', 'markdown'].includes(language) && nestsMermaid,
    );
    // Two on Writing diagrams and the home page's lint example.
    expect(nested.length).toBeGreaterThanOrEqual(3);
    // The fence marks are one colour; a highlighted diagram adds at least two more.
    expect(nested.filter(({ colors }) => colors < 3)).toEqual([]);
  });
});
