---
title: Customizing
description: Change the site's theme, logo and favicon, the diagram palette, captions and asset injection, turn on build-time validation, and set the browser target.
---

The template's look is a small layer on top of Starlight's, and its diagrams come from
astro-mermaid-kit, through its Starlight plugin, with one option set: `starlightMermaid({ palette })`
in the `plugins` of `astro.config.ts`. The first two sections cover the look. The next ones name an
option to change and link to the [kit's README][readme], which lists every value. The plugin takes
the same options as the `mermaidKit()` shown there. The last covers the browsers the site supports.

`@merfolk-js/starlight-mermaid` is the only diagram package the site installs. It brings the kit
with it, so where the kit's README imports from `@merfolk-js/astro-mermaid-kit/palettes` or
`@merfolk-js/astro-mermaid-kit/components`, import from the same path of
`@merfolk-js/starlight-mermaid` instead.

## Site theme

The theme is four files in `src/styles/`, loaded through Starlight's `customCss` in
`astro.config.ts`. `theme.css` holds:

- Starlight's colour variables: near-black ink greys and a teal accent, for the dark and the light
  theme. A comment there says what each step of grey paints.
- The logo's three colours, `--logo-pink`, `--logo-green` and `--logo-amber`, which the home page
  also uses. In the light theme its lint example sets darker shades of the pink and amber for its
  text, in `LintDemo.astro`, to keep 4.5:1 contrast.
- Fonts: headings in a rounded system face where there is one, and running text in Charter or the
  system's nearest serif. No font is downloaded.
- Small restyles, such as dotted outlines on inline code.

The other three stand alone. Remove any of them from `customCss`, and delete it, for Starlight's own
(the search dialog keeps this site's line of keys and highlight, which `Search.astro` styles):

- `header.css` makes the header a row of boxes: the wordmark over the sidebar, an open search, the
  links and the theme switch. It has room for up to four `social` links beside the `llms.txt`
  button, or one beside Starlight's language menu too. From the third link on, narrower windows get
  tighter boxes.
- `sidebar.css` makes the sidebar's list rows from edge to edge, with each section's title in a
  shaded row that stays in view while its links scroll.
- `search.css` makes the search dialog rows from edge to edge, with the field in view while the
  results scroll, and highlights the words that matched.

Change a colour by editing its variable. `pnpm test:build-output` fails if text, a link or a code
colour falls under 4.5:1 contrast on the page or on a code block. To go back to Starlight's own look, remove `customCss`
from `astro.config.ts`, and the `palette` option with it (see [Palette](#palette)). The home
page components still read the `--logo-*` and `--font-*` variables, and the footer `--fading-line`, so
keep those or remove the components too.

The home page is `src/content/docs/index.mdx`. Its hero is `src/components/Hero.astro`, which
draws the page's `hero` and `eyebrow` frontmatter, and its two other blocks are `LintDemo.astro` and
`Benefits.astro`. Remove `Hero` from `components` in `astro.config.ts` for Starlight's hero.

Until something is typed, the search dialog lists a few pages to start from. Edit `startPages` in
`src/components/Search.astro` to list your own. With a mouse, the arrow keys also move through the
results, and a line at the bottom of the dialog says which keys to use. The top of `Search.astro`
says how to drop that and keep the list; removing `Search` from `components` drops both, and
the shortcut from the search button's name. Search
works in a built site only: run `pnpm build`, then `pnpm preview`.

The theme switch in the header is `src/components/ThemeSelect.astro`: one button that flips between
light and dark, in place of Starlight's Dark, Light and Auto menu. Under the pointer its icon turns
into the other theme's: the moon in the accent colour, the sun in `--logo-amber`. The footer is
`src/components/Footer.astro`: Starlight's own footer, then the logo over a line of credits, beside
a few of the site's links in two short columns. The links come from `sidebar` and `social` in
`astro.config.ts`: the first three pages of the first sidebar group (`FEATURED` sets how many), then
one link to each other part of the sidebar and the social links. Edit the `builtWith` list there to
credit what your site uses, and the sentence above it to say what your site is. Remove either name
from `components` for Starlight's own.

Under each page's title, `src/components/PageTitle.astro` adds **Copy page** and **View Markdown**,
which copy and open the page as Markdown. See [Copy one page](../ai-tools/#copy-one-page), which also
says how to remove them. Beside the sidebar, the line under the title and the one over the footer
fade out towards it: change or replace `--fading-line` in `theme.css`.

On a phone, Starlight's menu is the sidebar, so the home page and the 404 page, which have no
sidebar, would have no menu. `src/components/Header.astro` gives them one: the sidebar's links,
then the `llms.txt` button and the theme switch, pinned to the bottom of the menu as on the docs
pages. Remove `Header` from `components` to leave those pages without a phone menu.

## Code blocks

Starlight draws code blocks with [Expressive Code](https://expressive-code.com/). This starter gives
it its own dark and light theme in place of Starlight's Night Owl, in `src/lib/code-theme.ts`: pink
keywords, blue keys and tags, teal functions and commands, amber strings and violet numbers, the
same in both themes. A block sits on the theme's surface colour, `--code-surface` in `theme.css`.

Change a colour in `DARK_CODE` or `LIGHT_CODE`, and keep each `background` equal to the surface
colour of its theme. The tints behind marked, inserted and deleted lines are `TEXT_MARKERS` in the
same file. The frames (the title bar, the terminal bar and the border) are `styleOverrides` under
`expressiveCode` in `astro.config.ts`. For a ready-made pair instead, set `themes` there to two
[Shiki theme names](https://expressive-code.com/guides/themes/), such as
`['github-dark', 'github-light']`, or remove `themes` and `styleOverrides` for Starlight's own.

## Logo and favicon

The header wordmark spells "Starlight Mermaid Starter", so replace it in your own site.
`src/components/SiteTitle.astro` draws it from `src/lib/logo.ts`. For a plain text title, remove
`SiteTitle` from `components` in `astro.config.ts` and delete both files: Starlight then shows the
`title` from its config, or an image if you set its
[`logo` option](https://starlight.astro.build/reference/configuration/#logo).

On pages with a sidebar, a line in the header continues the sidebar's edge past the logo. Keep your
logo or title narrower than the sidebar, or remove the `header.header::before` rule from
`src/styles/header.css`.

The favicon is `public/favicon.svg`, the wordmark's first initial. Replace it with your own square
SVG icon, then run `pnpm icons` to draw the rest of the set from it: `favicon.ico` for browsers
that don't read SVG icons, `apple-touch-icon.png` for iOS home screens, and the PNG icons that
`public/site.webmanifest` lists for installed apps. Change `name` and `short_name` in
`site.webmanifest` to your site's name.

## Share card

`public/og-card.png` is the picture that chat apps and social sites show beside a link to any page
of the site. It names this template, so replace it with your own 1200 by 630 PNG, and change its
`og:image:alt` text in `head` in `astro.config.ts` to describe the new one. Its address is built from
`site`, so it needs no other change.

## Palette

Diagrams use the kit's `rose-teal` palette, in a light and a dark version, with the dark `page`
colour set to the theme's dark background. The theme switch picks the version. The kit's
default preset is `neutral`: cool grey surfaces with one indigo accent. To use it, leave the option
out:

```ts
starlightMermaid();
```

To change some colours and keep the rest, override roles per mode with `definePalette()`:

```ts
import { definePalette } from "@merfolk-js/starlight-mermaid/palettes";

const palette = definePalette({
  preset: "neutral",
  light: { accent: "#2563eb" },
  dark: { accent: "#60a5fa" },
});

starlightMermaid({ palette });
```

Colours must be six-digit hex. Keep each mode's `page` role equal to the page background in that
mode, `--sl-color-black` in `src/styles/theme.css`. The kit also writes the palette as CSS custom properties, such as
`--mermaid-accent`, for your own CSS. See [Palettes][palettes].

## Caption wording

Each caption names the diagram type: "A Mermaid flowchart". Pass an object as `captions` to
reword a type or to drop the word "Mermaid":

```ts
starlightMermaid({
  captions: {
    mermaid: false,
    types: { kanban: { label: "task board", before: "task ", after: "" } },
  },
});
```

`captions: false` removes them. This wording is per diagram type, for the whole site. To add words to
one diagram's caption, write them on its fence: see
[Writing diagrams](../writing-diagrams/#fences). See also
[Caption wording][captions].

## Injected assets

By default the kit adds three things to every page: its stylesheet, the palette's custom
properties and a small browser script. Mermaid and the lightbox load only on pages with a diagram.
The `inject` option turns any of the three off, for example to import the stylesheet into a CSS
cascade layer of your own:

```ts
starlightMermaid({ inject: { styles: false } });
```

See [Where the assets go][inject].

## Icon packs and feed behaviour

Two newer options are not used here. `iconPacks` registers Iconify icon sets for architecture
diagrams and flowchart icon shapes. `feed.onUnavailable` (`'source'` or `'error'`) sets what a build
does when it cannot render the images for an RSS feed: fall back to the diagram's source, or fail.
See the [kit's README][readme] for both.

## Validation

`pnpm lint:markdown` already fails on a diagram that does not parse. The build can check each
fence as well. It is off by default, because the linter covers the same ground earlier. To turn it
on, install the checker:

```bash
pnpm add -D @mermaid-lint/core
```

Then change one line in `astro.config.ts`:

```ts
starlightMermaid({ validate: 'mermaid-lint' }),
```

A fence that fails stays an ordinary code block, and the build logs a warning with the file and
line. `validate: { onInvalid: 'error' }` fails the build instead. See [Validation][validation].

## Browser support

The template targets [Baseline](https://web.dev/baseline) **Widely available**: features that
have worked in all of Chrome, Edge, Firefox and Safari, on desktop and mobile, for at least 30
months. It is a safe default while you don't yet know who your readers are.

What follows the target:

| Where                                                     | What it does                                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `css/use-baseline` (`@eslint/css`) in `eslint.config.mjs` | Flags CSS features outside the target in `.css` files                                 |
| `baseline-js/use-baseline` in `eslint.config.mjs`         | Flags JavaScript features outside it in `src/**/*.ts`, such as the theme switch's     |
| `vite.build.target` in `astro.config.ts`                  | `'baseline-widely-available'`: Lightning CSS adds the prefixes and fallbacks it needs |

`pnpm lint:code` runs both rules. Some things don't follow the target:

- **Not linted:** `.astro` files, so their `<style>` blocks and any `<script>` left in them; HTML
  elements and attributes; and code that runs in Node, such as config files, `scripts/` and tests.
  Keep a component's browser script in `src/scripts/`, as `ThemeSelect.astro` does, to have it
  checked.
- **Imported modules aren't lowered.** Code written in a `<script>` block is lowered to
  `vite.build.target`, but the modules it imports are built for `esnext`, so the lint is what keeps
  the site's own scripts inside the target.
  Starlight, the kit and Mermaid ship as their authors built them.
- Vite's `baseline-widely-available` is a list of browser versions fixed in each Vite release, a
  little older than today's Widely available, so the CSS gets a few more fallbacks than it needs.

There is no `browserslist` field in `package.json`, because nothing in the template reads one. If
you add a tool that does, such as Autoprefixer, give it the same target:
`"browserslist": ["baseline widely available"]`.

### A feature outside the target

If a browser can just skip it, write it plainly. A browser drops a declaration it doesn't
understand and keeps the rest of the rule, so a property or value that only adds to the page needs
no guard, and the build adds any prefixed forms the target needs. The rule still flags it, so add a
one-line exception that says what happens without it:

```css
/* The header lets the page show through, blurred. */
header.header {
  /* eslint-disable-next-line css/use-baseline -- Not Widely available yet; without it, the page shows through the header unblurred. */
  backdrop-filter: blur(12px);
}
```

Use `@supports` when support changes what else the CSS says: a different rule for browsers without
the feature, declarations that only make sense together, or a new selector, since a browser that
doesn't know a selector drops the whole rule. The rule accepts a feature inside an `@supports`
block that tests for it, and the build adds prefixed forms to the test too. A see-through panel,
for example, is only readable with the blur behind it:

```css
.panel {
  background: white;
}

@supports (backdrop-filter: blur(8px)) {
  .panel {
    background: rgb(255 255 255 / 60%);
    backdrop-filter: blur(8px);
  }
}
```

In TypeScript, the rule flags a feature even behind a check such as `'requestIdleCallback' in
window`, so give it a fallback and a one-line exception that says what happens without it:

```ts
// eslint-disable-next-line baseline-js/use-baseline -- Limited availability; setTimeout stands in.
const onIdle = window.requestIdleCallback ?? ((callback: () => void) => setTimeout(callback, 1));
```

### Changing the target

Set `available` in both rules in `eslint.config.mjs` to the same value:

- `'newly'` for Newly available: features in the current version of every one of those browsers,
  without the 30 months' wait.
- A year, such as `2025`, for features that became Baseline in that year or earlier.

Leaving `vite.build.target` as it is stays safe: the build only adds fallbacks the newer target
doesn't need. To make the build follow too, give it the oldest version of each browser in Vite's
form, such as `['chrome141', 'edge141', 'firefox145', 'safari26.2', 'ios26.2']`;
`npx browserslist "baseline 2025"` lists them.

[readme]: https://github.com/merfolk-js/mermaid-kit/blob/main/packages/astro-mermaid-kit/README.md
[palettes]: https://github.com/merfolk-js/mermaid-kit/blob/main/packages/astro-mermaid-kit/README.md#palettes
[captions]: https://github.com/merfolk-js/mermaid-kit/blob/main/packages/astro-mermaid-kit/README.md#caption-wording
[inject]: https://github.com/merfolk-js/mermaid-kit/blob/main/packages/astro-mermaid-kit/README.md#where-the-assets-go
[validation]: https://github.com/merfolk-js/mermaid-kit/blob/main/packages/astro-mermaid-kit/README.md#validation
