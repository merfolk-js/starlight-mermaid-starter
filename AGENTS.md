# AGENTS.md

Guidance for AI agents and contributors working in this repository.

## What this is

`starlight-mermaid-starter` is a public GitHub template for Starlight documentation sites with
Mermaid diagrams. It shows one setup: `starlightMermaid()`, the Starlight plugin of
[astro-mermaid-kit](https://github.com/merfolk-js/mermaid-kit), which turns
`mermaid` fences into captioned figures drawn in the browser, plus Mermaid validation and
formatting in the lint and Prettier steps. It is a template, so keep it small and generic: no
personal content, analytics, blog, RSS, i18n, extra search provider or deploy
configuration. Its sibling for plain Astro sites is
[astro-mermaid-starter](https://github.com/merfolk-js/astro-mermaid-starter).

## Layout

- `astro.config.ts`: Starlight, with `starlightMermaid()` from `@merfolk-js/starlight-mermaid` in its
  `plugins`. The plugin adds the kit and its Mermaid grammars, so don't list `mermaidKit()` or the
  grammars too. It is the one diagram package in `package.json`: it re-exports the kit's
  `/palettes` (`definePalette`), `/components` (`<MermaidDiagram>`) and `/mermaid-config`, so
  import those from `@merfolk-js/starlight-mermaid` and don't add `@merfolk-js/astro-mermaid-kit`
  beside it. `site` is the address of the template's live demo, for the owner to change.
  `starlightLlmsTxt()` writes the `llms.txt` files; its `customSelectors` drop the kit's drawn
  `pre.mermaid` and Starlight's heading anchors, so each diagram comes out once, as its source.
- `src/content/docs/`: the pages, a Starlight content collection (`src/content.config.ts`).
  `gallery.md` holds one diagram of each type. `style-guide/` shows how the site draws Markdown, code
  blocks, components and diagrams; a **Starter:** line under a heading marks what the starter adds
  or restyles, and its overview lists each addition.
- `src/styles/theme.css`: the site's look, loaded through Starlight's `customCss`: Starlight's
  colour variables as the merfolk-js brand's ink greys with a teal accent, the logo's three `--logo-*` colours, fonts, and
  small restyles of Starlight's own parts. `--fading-line` is the line under a page's title and over
  the footer (`Footer.astro`), beside the sidebar. Its dark `--sl-color-black` and the palette's
  dark `page` colour in `astro.config.ts` must stay equal. `src/lib/code-theme.ts` holds the code blocks' dark and light themes, passed to Expressive Code in `astro.config.ts`; each sits on the theme's surface colour (`--sl-color-gray-6` dark, `--sl-color-gray-7` light). `tests/build-output/theme.test.mjs` holds the text and code colours to 4.5:1 and checks the colours that must stay equal. `header.css`, `sidebar.css` and
  `search.css` beside it draw the header's boxes, the sidebar's list and the search dialog. Each
  stands alone: a site can drop any of them from `customCss` and get Starlight's own (the search
  dialog keeps this site's line of keys and highlight, which `Search.astro` styles), so put nothing
  in them that other parts need. The search dialog's markup is Pagefind's, so check it on a
  Starlight bump; it shows only in a built site, not in the dev server.
- With a mouse, the arrow keys move one highlight through the search results
  (`src/scripts/search-keys.ts`), a page's sections and "Load more results" included, while focus
  stays in the field (the [combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)).
  Down and Up also walk the pages to start from. The script adds the roles to Pagefind's markup each
  time it draws, and relies on its class names. It takes the results to be for what the field held
  when Pagefind last showed its "Searching" line; it only compares that line's text, so a
  translation without the search term could miss a search started during another. A line of keys
  (the `search-keys` template in `Search.astro`, which also names the list in `data-results`) is the
  bottom row with a mouse and a window of 40rem by 30rem. Its Esc button takes the place of
  Starlight's close button, which `search.css` shows wherever the line isn't, at every width.
  Without a mouse the script adds nothing. Another Starlight site can copy it: it needs a `Search`
  override that renders Starlight's own (`<Default />`), registered under `components` in
  `astro.config.ts`. Take `search-keys.ts`, its import, that template and the `<style is:global>`
  block in `Search.astro`, and all the `site-search` and `#starlight__search` rules in `search.css`.
  Those layout rules are needed too: the results must scroll inside the dialog, under the field and
  over the line, and the close button must show where the line doesn't. A site with its own dialog
  layout must do the same. The script has no imports, and the pages to start from
  (`.search-start a`) are optional.
- `src/components/`: `SiteTitle.astro` (the header wordmark, drawn from `src/lib/logo.ts`) and
  `ThemeSelect.astro` (a light / dark button), `Hero.astro` (the home page hero) and `Footer.astro`
  (Starlight's footer, then the logo over a line of credits beside a few of the site's links in two
  short columns, made from `sidebar` and `social`; like astro-mermaid-starter's footer, so keep the
  two alike) replace Starlight's through `components` in `astro.config.ts`. `SocialIcons.astro` puts
  an `llms.txt` button before the social links and opens those in a new tab; the button leads to
  `src/content/docs/ai-tools.md`, which lists the `llms.txt` files. `Search.astro` lists pages to start from in the search dialog
  until something is typed, and adds the line of keys under its results. `Header.astro` adds a phone
  menu (the sidebar's links and Starlight's mobile menu footer) to the pages with no sidebar, the
  home page and the 404 page, where Starlight has none. `PageTitle.astro` adds "Copy page" and "View
  Markdown" to Starlight's title, on the bottom edge of the title's `.content-panel`, which keeps
  room for them with `--actions-height`. `LintDemo.astro` and `Benefits.astro` are used by the home
  page, `src/content/docs/index.mdx`.
- `src/scripts/`: `theme-select.ts`, the theme switch's script, imported by `ThemeSelect.astro`,
  `search-start.ts`, which puts `Search.astro`'s list in the dialog, `search-keys.ts`, the search's
  arrow keys and line of keys, `search-label.ts`, which names the search button after all that it
  shows, and `page-actions.ts`, "Copy page" in `PageTitle.astro`. Browser scripts live here rather than in `.astro` files, which ESLint doesn't read.
- `public/favicon.svg`: the favicon, the wordmark's first initial. `scripts/icons.mjs`
  (`pnpm icons`) draws `favicon.ico`, `apple-touch-icon.png` and the `icon-*.png` files that
  `public/site.webmanifest` lists from it. `head` in `astro.config.ts` links the ICO, the
  apple-touch icon and the manifest; Starlight links the SVG itself.
- `public/og-card.png`: the 1200x630 share card every page links in `og:image` (`head` in
  `astro.config.ts`, with its size and alt text). It was drawn outside this repository, with
  merfolk-js/brand's card layout (`pnpm og` there) and the favicon's mark.
- `src/pages/robots.txt.ts`: `robots.txt`, naming the sitemap from `site`.
  `src/pages/[...slug].md.ts`: each page's Markdown version (`/deploying.md`), from its source
  through `src/lib/page-markdown.ts`. The home page and the 404 page have none.
  `src/lib/route-data.ts`: Starlight route middleware that links it in the page's head,
  marks the 404 page `noindex, follow` and drops its canonical link and `og:url`.
- `tests/build-output/`: Vitest checks against the built `dist/`. `tests/e2e/`: Playwright smoke
  tests in Chromium against `astro preview`, for what only runs in a browser.
  `tests/e2e/a11y.spec.ts` runs axe-core on one page of each layout (home, docs, diagrams, 404)
  in both themes and fails on any violation; the few it sets aside are commented there.
- `.github/`: CI, CodeQL, Dependabot, a composite setup action, issue and pull request templates.

The components are markup and CSS; the scripts in `src/scripts/` are covered by the browser
tests. There are no unit tests. `tests/build-output/seo.test.mjs` covers the share card, the icons,
the home page's title, the 404 page and `robots.txt`.

## Commands

Node 22.23.4+, 24.16+ or 26.3+ (26 is the default, in `.node-version`) and pnpm 10 are required;
CI's `compat` job checks 22 and 24. typos, actionlint and zizmor are not on npm: `brew bundle`
installs them from the `Brewfile`. Run `pnpm exec playwright install chromium` once for the browser
tests.

| Command                  | Purpose                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `pnpm dev`               | Dev server.                                                                                 |
| `pnpm build`             | Build to `dist/`.                                                                           |
| `pnpm icons`             | Redraw the PNG and ICO icons from `public/favicon.svg`.                                     |
| `pnpm format`            | Format everything, diagram source included.                                                 |
| `pnpm lint`              | ESLint, markdownlint (with Mermaid validation), typos, knip, actionlint and zizmor.         |
| `pnpm check`             | `astro check`.                                                                              |
| `pnpm test:build-output` | Tests against `dist/`; run `pnpm build` first.                                              |
| `pnpm test:e2e`          | Browser smoke tests (Playwright, Chromium) against `astro preview`; run `pnpm build` first. |
| `pnpm verify`            | Everything CI runs. Run it before opening a PR.                                             |

## Conventions

- Run `pnpm verify` before a pull request. CI runs the same checks and `ci` is the required status
  check.
- Keep `starlightMermaid()` to its `palette` option. The template shows the short setup; the Customizing page
  shows the options and links to the kit's README instead of repeating it.
- Mermaid validation lives in markdownlint (`@mermaid-lint/markdownlint`). Do not add a second
  validator. Markdown outside the folders in `.markdownlint-cli2.mjs` `globs` needs a glob added.
- Do not hand-write diagram captions. The kit generates them; reword them with its `captions`
  option.
- Open every link to another host in a new tab, and keep links to this site in the same tab, full
  addresses included. Markdown links need nothing extra: `src/lib/rehype-external-links.ts` does it.
  In a component, add `{...NEW_TAB}` from `src/lib/new-tab.ts`; in the home page's `hero` actions, set
  `target` and `rel` in `attrs`. `theme.css` tells a screen reader "(opens in a new tab)"; a link
  with an `aria-label` needs those words in the label. `tests/build-output/links.test.mjs` checks
  every link on every built page. Starlight's own `editLink` and `credits` links open in the same
  tab, so a site that turns one on overrides that component to add `NEW_TAB`. The same test fails on
  a link within the site to a page, file or heading that isn't there.
- Let Prettier lay out diagram source: run `pnpm format` instead of re-indenting by hand.
- If the kit misbehaves, report it in the kit's repository rather than working around it here.
- The browser support target is Baseline Widely available. ESLint flags features outside it:
  `css/use-baseline` (`@eslint/css`) in `.css` files and `baseline-js/use-baseline` in
  `src/**/*.ts`. Write a CSS feature that a browser can skip as a plain declaration with a
  one-line exception and a reason; use `@supports` only when the CSS without it must differ. "Browser support" on the Customizing page has the details.
- ESLint uses type-aware typescript-eslint rules. Fix a `no-floating-promises` or `no-unsafe-*`
  report with a type or an `await` rather than disabling the rule.
- Add a real word that typos flags to `[default.extend-words]` in `_typos.toml`.
- Checks of built HTML and CSS go in `tests/build-output/`; checks that need scripts to run go in
  `tests/e2e/`. Keep the browser suite a small smoke test in Chromium. The Playwright preview runs
  on port 4391, away from the ports `astro dev` uses.
- Workflow actions are pinned to commit SHAs with a version comment; Dependabot bumps both. The
  versions of typos, actionlint and zizmor in `ci.yml` are bumped by hand. Shared setup (pnpm, Node
  from `.node-version`, install) lives in `.github/actions/setup`.
- knip fails on unused files, dependencies and exports: delete them.
- `site` in `astro.config.ts` is the one place the site's address is written: canonical links, the
  sitemap, `robots.txt` and the share card's address are all built from it. Don't hard-code it
  elsewhere; tests may name the demo address.
- After changing `public/favicon.svg`, run `pnpm icons` and commit the files it writes. Keep
  `theme_color` in `public/site.webmanifest` equal to the dark `--sl-color-black`.
- Keep every page's description between about 70 and 160 characters: it is the search snippet and
  the link preview text. The home page's `head` sets a title without Starlight's " | <site title>",
  which would repeat the name there.
- Update `CHANGELOG.md` under Unreleased for user-visible changes. Releasing is in
  `CONTRIBUTING.md`. Never add email addresses or
  secrets to the repository.

## Adding a diagram

1. Add a fence with the `mermaid` language to a page in `src/content/docs/`.
2. Run `pnpm format`, then `pnpm lint:markdown`. Fix any reported syntax error: it is reported with
   line and column.
3. Run `pnpm dev` and check the diagram in both themes, and that Enlarge and the source button
   work.
4. Run `pnpm verify`. If you added a diagram to the gallery, update the count in
   `tests/build-output/figures.test.mjs` and `tests/e2e/diagrams.spec.ts`.
