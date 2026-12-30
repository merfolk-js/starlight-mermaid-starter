import { describe, expect, it } from 'vitest';
import { builtPages, readBuilt } from './helpers.mjs';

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
});
