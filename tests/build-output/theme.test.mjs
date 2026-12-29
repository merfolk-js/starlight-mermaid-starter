import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CODE_THEMES, DARK_CODE, LIGHT_CODE, TEXT_MARKERS } from '../../src/lib/code-theme.ts';

const read = (file) => fs.readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const css = read('src/styles/theme.css');

/** The hex colours a rule in theme.css declares as custom properties, by name. */
function tokens(selector) {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries(
    [...block.matchAll(/(--[\w-]+): (#[0-9a-f]{3,8});/g)].map(([, name, value]) => [name, value]),
  );
}

const DARK = tokens(':root');
const LIGHT = tokens(":root[data-theme='light']");

/** A `#rgb` colour written out as `#rrggbb`. */
const sixDigits = (hex) => (hex.length === 4 ? hex.replace(/[0-9a-f]/g, '$&$&') : hex);

/** The relative luminance of a `#rgb` or `#rrggbb` colour, as WCAG 2 defines it. */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(sixDigits(hex).slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** A `#rrggbbaa` colour over an opaque `#rrggbb` one, as the `#rrggbb` a browser paints. */
function over(tint, behind) {
  behind = sixDigits(behind);
  const alpha = parseInt(tint.slice(7, 9), 16) / 255;
  const channel = (i) =>
    Math.round(
      parseInt(tint.slice(i, i + 2), 16) * alpha +
        parseInt(behind.slice(i, i + 2), 16) * (1 - alpha),
    );
  return `#${[1, 3, 5].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`;
}

/** The WCAG 2 contrast ratio of two colours, from 1 to 21. */
function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('site colours', () => {
  it.each([
    ['dark', DARK, '--sl-color-gray-6', '--sl-color-accent-high'],
    ['light', LIGHT, '--sl-color-gray-7', '--sl-color-accent'],
  ])('%s text keeps 4.5:1 on the page and on a surface', (_theme, t, surface, link) => {
    const text = [
      '--sl-color-white',
      '--sl-color-gray-1',
      '--sl-color-gray-2',
      '--sl-color-gray-3',
    ];
    for (const name of [...text, link]) {
      for (const behind of ['--sl-color-black', surface]) {
        expect(contrast(t[name], t[behind]), `${name} on ${behind}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    // The current page in the sidebar: the strong accent on the accent's tint.
    expect(
      contrast(t['--sl-color-accent-high'], t['--sl-color-accent-low']),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps a light link at 4.5:1 on a row under the pointer', () => {
    // Starlight's file tree, among others, puts the accent on gray-6 when a row is hovered.
    expect(contrast(LIGHT['--sl-color-accent'], LIGHT['--sl-color-gray-6'])).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it.each([
    ['dark', DARK, DARK_CODE, '--sl-color-gray-6', '--sl-color-accent-high'],
    ['light', LIGHT, LIGHT_CODE, '--sl-color-gray-7', '--sl-color-accent'],
  ])('%s selected text keeps 4.5:1', (_theme, t, code, surface, link) => {
    expect(t['--selection']).toMatch(/^#[0-9a-f]{8}$/);
    const text = { ...code, quiet: t['--sl-color-gray-3'], link: t[link] };
    delete text.background;
    for (const behind of ['--sl-color-black', surface]) {
      const selected = over(t['--selection'], t[behind]);
      for (const [name, colour] of Object.entries(text)) {
        expect(contrast(colour, selected), `${name} on ${behind}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('uses the dark page colour for the diagram palette and the web manifest', () => {
    const page = DARK['--sl-color-black'];
    expect(read('astro.config.ts')).toContain(`dark: { page: '${page}' }`);
    expect(JSON.parse(read('public/site.webmanifest')).theme_color).toBe(page);
  });
});

describe('code themes', () => {
  it.each([
    ['dark', DARK_CODE, DARK['--sl-color-gray-6']],
    ['light', LIGHT_CODE, LIGHT['--sl-color-gray-7']],
  ])('%s sits on the surface colour, each colour at 4.5:1 or more', (_theme, palette, surface) => {
    expect(palette.background).toBe(surface);
    for (const [role, colour] of Object.entries(palette)) {
      expect(colour, role).toMatch(/^#[0-9a-f]{6}$/);
      if (role === 'background') continue;
      expect(contrast(colour, palette.background), role).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each([
    ['dark', DARK_CODE, 0],
    ['light', LIGHT_CODE, 1],
  ])('%s keeps each colour at 4.5:1 on a marked, added or removed line', (_theme, palette, i) => {
    for (const marker of ['markBackground', 'insBackground', 'delBackground']) {
      const line = over(TEXT_MARKERS[marker][i], palette.background);
      for (const [role, colour] of Object.entries(palette)) {
        if (role === 'background') continue;
        expect(contrast(colour, line), `${role} on ${marker}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('has a dark theme, then a light one', () => {
    expect(CODE_THEMES.map((theme) => theme.type)).toEqual(['dark', 'light']);
  });

  it('gives each line marker a dark and a light colour, as hex', () => {
    for (const [name, colours] of Object.entries(TEXT_MARKERS)) {
      expect(colours, name).toHaveLength(2);
      for (const colour of colours) expect(colour, name).toMatch(/^#[0-9a-f]{6}([0-9a-f]{2})?$/);
    }
  });
});
