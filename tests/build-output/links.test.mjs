import { describe, expect, it } from 'vitest';
import { builtFiles, builtPages, decodeEntities, readBuilt } from './helpers.mjs';

/** `site` in astro.config.ts. */
const SITE = 'https://merfolk-starlight-starter.jasonworden.com';

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

// A copy button holds its code sample's text, which can have an `<a>` of its own.
const withoutSamples = (html) => html.replace(/\sdata-code="[^"]*"/g, '');

const links = builtPages().flatMap((page) =>
  (withoutSamples(readBuilt(page)).match(/<a\s[^>]*>/g) ?? []).map((tag) => ({
    page,
    tag,
    href: attribute(tag, 'href') ?? '',
  })),
);

/** Whether a link leads to another host. A full address on this site's own host doesn't. */
function isExternal({ href }) {
  const url = new URL(href, SITE);
  return /^https?:$/.test(url.protocol) && url.host !== new URL(SITE).host;
}

const files = new Set(builtFiles());

/** Whether the build has what an address on this site names: the file, and the place in the page. */
function isThere({ pathname, hash }) {
  const path = decodeURIComponent(pathname).replace(/^\//, '');
  const file = [path, `${path.replace(/\/$/, '')}/index.html`.replace(/^\//, '')].find((name) =>
    files.has(name),
  );
  if (!file) return false;
  if (!hash || !file.endsWith('.html')) return true;
  const ids = [...withoutSamples(readBuilt(file)).matchAll(/\sid="([^"]*)"/g)];
  return ids.some(([, id]) => decodeEntities(id) === decodeURIComponent(hash.slice(1)));
}

const external = links.filter(isExternal);
const describeLink = ({ page, tag }) => `${page}: ${tag}`;

describe('links', () => {
  it('to another site open in a new tab, with noopener, on every page', () => {
    expect(external.length).toBeGreaterThan(0);
    const opensInNewTab = ({ tag }) =>
      attribute(tag, 'target') === '_blank' && /\bnoopener\b/.test(attribute(tag, 'rel') ?? '');
    expect(external.filter((link) => !opensInNewTab(link)).map(describeLink)).toEqual([]);
  });

  // theme.css adds the words to the other links; an `aria-label` replaces what it adds.
  it('to another site say so in their label, where they have one', () => {
    const unsaid = external.filter(({ tag }) => {
      const label = attribute(tag, 'aria-label');
      return label !== undefined && !label.includes('(opens in a new tab)');
    });
    expect(unsaid.map(describeLink)).toEqual([]);
  });

  it('within the site stay in the same tab', () => {
    const internal = links.filter((link) => !isExternal(link));
    expect(internal.length).toBeGreaterThan(0);
    expect(internal.filter(({ tag }) => attribute(tag, 'target')).map(describeLink)).toEqual([]);
  });

  it('within the site lead to a page or file that is there, and to a heading on it', () => {
    const broken = links.filter((link) => {
      const url = new URL(decodeEntities(link.href), new URL(link.page, SITE));
      return url.host === new URL(SITE).host && !isThere(url);
    });
    expect(broken.map(describeLink)).toEqual([]);
  });
});
