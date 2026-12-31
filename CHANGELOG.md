# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `THIRD-PARTY-LICENSES`, with the notices for the Iconoir and Tabler icons in the theme toggle.
- The template targets Baseline Widely available. ESLint flags CSS (`@eslint/css`) and
  JavaScript (`eslint-plugin-baseline-js`) features outside it, `pnpm lint:code` now covers `.css`
  files, and `vite.build.target` follows it, so the CSS gets the prefixes and fallbacks older
  Safari needs. "Browser support" on the Customizing page says what is checked and how to change
  the target.
- Until something is typed, the search dialog lists pages to start from. Edit `startPages` in
  `src/components/Search.astro` to list your own.
- With a mouse, the arrow keys move through the search results and Enter opens one. In a window of
  at least 40rem by 30rem, a line at the bottom of the dialog says which keys to use and has an Esc
  button that closes it, in place of the close button at the top. `src/components/Search.astro` says
  how to remove them.
- Each docs page has a Markdown version, at its address with `.md` in place of the last slash, such
  as `/deploying.md`. **Copy page** and **View Markdown**, two boxes on the line under the title,
  copy and open it, and the page's `<head>` links it. On a phone the boxes are a row as wide as the
  page. "Use with AI tools" says how to remove them.

- A test fails on a link within the site to a page, file or heading that isn't there.

### Changed

- A screen reader hears all that the search button shows, such as "Search Ctrl K", so voice control
  can press it by those words. The axe test no longer leaves the button out.
- Every link to another site opens in a new tab. The header's GitHub icon now does too, and a screen
  reader hears "(opens in a new tab)" on each one. Components take the attributes from `NEW_TAB` in
  `src/lib/new-tab.ts`, and a test checks every link on every built page.
- Beside the sidebar, the line under a page's title and the one over the footer are as wide as the
  page's column and fade out towards the sidebar.
- Diagrams are set up by astro-mermaid-kit's Starlight plugin, `@merfolk-js/starlight-mermaid`: one
  `starlightMermaid({ palette })` line in Starlight's `plugins`, in place of `mermaidKit()` in
  `integrations` and the two Mermaid grammars in `expressiveCode`. It takes the same options. It is
  the only diagram package to install: it brings the kit with it, and `definePalette` and
  `<MermaidDiagram>` are imported from `@merfolk-js/starlight-mermaid/palettes` and
  `@merfolk-js/starlight-mermaid/components`. If your site was made from an earlier version of
  this template, change those two imports and remove `@merfolk-js/astro-mermaid-kit` from
  `package.json`.
- astro-mermaid-kit is now 0.9. The Enlarge and source buttons are faint icons with no border, and
  show their names in the browser's tooltips; `starlightMermaid({ tooltips: false })` turns those
  off. Captions read "A Mermaid flowchart" instead of "A flowchart in
  Mermaid", and a fence can add words of its own with `caption="…"`. If you set
  `captions.mermaidLink`, rename it to `captions.mermaid`.
- The footer has the logo over a line of credits, beside a few of the site's links in two short
  columns, like astro-mermaid-starter's. The links come from `sidebar` and `social` in
  `astro.config.ts`: the first three pages of the first sidebar group, then one link to each other
  part of the sidebar and the social links. It is laid out by the width of the page's text: the
  logo is beside the columns where there is room and over them where there is not. The credits are
  shorter: "A free Starlight starter. Built with Mermaid, mermaid-lint and astro-mermaid-kit." The
  social icons are gone from the footer; GitHub is a link in the last column.
- A new palette, the merfolk-js brand's: a near-black page (`#14161f`) and ink greys in place of
  slate, and a teal accent in place of blue, in both themes. Hairlines are a step stronger in the
  dark theme, and selected text is tinted with the accent. Bold text in running prose takes the
  strong-text grey, so it stands out by colour as well as weight.
- Code blocks have their own dark and light theme (`src/lib/code-theme.ts`) in place of Starlight's
  Night Owl: the logo's pink, teal and amber with blue and violet, on the theme's surface colour,
  with roomier lines and a hairline frame. "Code blocks" on the Customizing page says how to change
  them. `tests/build-output/theme.test.mjs` holds the text and code colours to 4.5:1 contrast, also on a
  marked, added or removed line and while selected.
- The axe test also covers the Customizing, Deploying and AI tools pages, and
  `tests/e2e/a11y-states.spec.ts` checks one control of each kind under the pointer and with
  keyboard focus: its text keeps its contrast and its focus shows.
- The theme switch's script moved from `ThemeSelect.astro` to `src/scripts/theme-select.ts`, so
  ESLint checks it.
- On pages with a sidebar, the sidebar's edge carries on up through the header. The wordmark is a
  little smaller, except on phones, so that it fits over the sidebar.
- The header's `llms.txt` and GitHub links and the theme switch each sit in a box as tall as the
  header, with a line between them. On wide docs pages the links end where the page's text does, and
  the theme switch is over the "On this page" column. Only the icon and the padding around it are
  the switch, not the whole column's width.
- The header's search has no box of its own. It fills the header from the sidebar to the links, and
  its icon starts where the page's text does. On a page with no sidebar, such as the home page, it
  is a box as wide as a field, with a line at each end.
  Its keyboard shortcut is a square key at the far end of the box. Under the pointer the box gets an
  accent line along its bottom edge, an accent icon and a brighter key.
- The header's search, links and theme switch are the same grey at rest. The search and the links
  are brighter under the pointer, on a tint.
- The theme switch's icon is one drawing, in which a shadow slides over the sun to make the moon.
  Under the pointer it turns into the other theme's icon, in color: the moon in the accent color,
  the sun in the logo's amber. After a click it is the new theme's own icon, in grey.
- The search dialog is rows from edge to edge. The field stays in view while the results scroll,
  "Load more results" is the last row, and the words that matched are highlighted.
- The sidebar's list, and the home page's phone menu, are rows from edge to edge. A section's title
  is a shaded row between lines, which stays in view on desktop while its links scroll, and the
  current page's row is tinted with a bar at its start, in place of the soft pill.
- The header's styles are in `src/styles/header.css`, the sidebar's in `src/styles/sidebar.css` and
  the search dialog's in `src/styles/search.css`. Remove any of them from `customCss` in `astro.config.ts` for Starlight's own.

### Fixed

- The text is centered on windows narrower than 1152px, where Starlight leaves it against the left
  edge. The "On this page" bar and the header's search start where the text does.
- A page opened at a `#heading` stays there when the diagrams above it are drawn, and every drawn
  diagram has an accessible name. Both come with `@merfolk-js/astro-mermaid-kit` 0.5.2.
- The home page hero's outline buttons are filled with the page colour, so the hero's dot grid no
  longer shows through them, and tint over that colour on hover.

## [0.1.0] - 2026-12-21

### Fixed

- The wavy line under a word of the home page heading has no breaks along it and no flattened
  crests. It was a short wave repeated across the word, with a small gap at each join; it is now
  one long wave.
- Diagrams no longer sit on a bordered card. The card's padding replaced the kit's space above
  the diagram, which put the source and Enlarge buttons on the card's border, and its border ran
  against the caption. Figures now use the kit's own spacing.
- The home page's title no longer repeats the site name ("Starlight Mermaid Starter | Starlight
  Mermaid Starter").
- The 404 page is marked `noindex` and has no canonical link, so search engines don't index it as
  a page of the site.
- A `mermaid` fence shown inside a Markdown or MDX code block, as in the examples on Writing
  diagrams, is highlighted as Mermaid in place of one colour. The home page's lint example is now
  an ordinary highlighted code block too.
- Inline code in a heading no longer has a dotted box around it.
- Heading link icons have more room after the heading text, so they no longer touch it on a
  phone. The home page's section headings have no link icon, which overlapped their text.
- In the light theme, the sidebar's current page is in the darker accent, which meets the 4.5:1
  contrast minimum on its pill, and the struck-out example on the home page is less faded.
- In the light theme, the home page's lint example prints its error in a darker pink and its
  explanation in a darker amber, which meet the 4.5:1 contrast minimum on the example's pane. The
  marked bad line uses the same pink. The dark theme is unchanged.

### Changed

- The home page hero keeps its drawing on phones and tablets, centred below the buttons, where it
  was hidden below 1024px wide. Wide screens are unchanged.
- On narrow screens, the "On this page" bar shows the section being read on the left and the
  "On this page" toggle on the right, as plain text in place of Starlight's bordered button. The
  bar has a solid background, so the page no longer shows through it.
- `@mermaid-lint/prettier-plugin` and `@mermaid-lint/markdownlint` are at 0.84.2 or later. From
  that version Prettier leaves an `mmd` fence alone, so Mermaid source shown as an unformatted
  example stays as written.
- Mermaid 13: `mermaid` `^13.0.0` and `@merfolk-js/astro-mermaid-kit` `^0.5.0`, the first kit
  release that runs on it. Diagrams are still drawn in the browser. Mermaid 13 draws labels as SVG
  text, takes its colours from CSS variables and has its own layout engine, so diagrams look a
  little different. `@mermaid-lint/markdownlint` and `@mermaid-lint/prettier-plugin` move to
  `^0.84.1`.
- The grammar injection that highlights a `mermaid` fence inside a Markdown code block now comes
  from the kit (`mermaidInMarkdown`); `src/lib/mermaid-in-markdown.ts` is gone.
- Move to `@merfolk-js/astro-mermaid-kit` 0.4.0, the kit's new package name, from
  `astro-mermaid-kit` 0.2.0. Imports use the scoped name (`@merfolk-js/astro-mermaid-kit/grammar`,
  `/components`, `/palettes`). The built pages' markup is unchanged; 0.3.0 adds opt-in fence
  captions, per-diagram width and alignment, and ELK layout, which the template does not use.
- The repository, the kit, the sibling astro-mermaid-starter and the README badge now link to the
  `merfolk-js` GitHub organization.
- A new look, shared with astro-mermaid-starter: a slate theme with a blue accent on top of
  Starlight's (`src/styles/theme.css`), rounded headings and serif running text, a header wordmark
  with each initial drawn as a small diagram, and a home page with its own hero, a tabbed diagram
  to try, a picture of the lint step and three benefit cards. The Customizing page says how to
  change or remove each part.
- A one-button theme switch, a sun that turns into a moon, in place of Starlight's Dark, Light and
  Auto menu. A visitor who never presses it still follows their system's setting.
- A footer on every page under Starlight's own: a "Built with" line and the site's social links.
- A new favicon: an S that ends in a star, the wordmark's first initial. The old one was
  astro-mermaid-starter's A.
- Diagrams use the kit's `rose-teal` palette in place of `neutral`, with the dark page colour set
  to the theme's.
- A diagram in a Starlight tab that is not showing is now drawn at its full size.

- Move to astro-mermaid-kit 0.2.0: the `<MermaidDiagram>` source view is now drawn by Expressive
  Code, matching the fences' frame, copy button and theme switching.
- Deploying and Writing diagrams say that turning off the lightbox or the source view leaves a
  diagram out of the `llms.txt` files.
- `site` is the live demo's address, `https://starlight-starter.merfolkjs.com`, in place of the
  `https://example.com` placeholder.
- Deploying has a Choosing a setup section: require the `ci` check on `main` before a host builds
  from Git, or deploy from GitHub Actions after `ci` on a private repository on GitHub Free.

### Added

- A Style guide section, in the sidebar after the gallery: pages showing how the site draws
  Markdown, code blocks, components and diagrams, with each of the starter's additions marked, and
  an overview that lists them.
- An accessibility check in the browser tests: `tests/e2e/a11y.spec.ts` runs axe-core on the
  home page, a docs page, the diagram pages and the 404 page, in the light and the dark theme.
- A share card: every page links `public/og-card.png` in `og:image`, with its size and alt text,
  so a link to the site shows a picture in chat apps and social sites. Starlight set
  `twitter:card` to `summary_large_image` but added no image, so previews showed none. Customizing
  says how to replace it.
- `robots.txt`, which names the sitemap's address, built from `site`.
- A full favicon set beside `favicon.svg`: `favicon.ico`, an apple-touch icon for iOS home screens,
  and 192 and 512px icons (one maskable) listed in a new `site.webmanifest`. `pnpm icons` draws
  them from `public/favicon.svg`, so a site made from the template replaces one file and reruns it.
- A phone menu on the home page and the 404 page, which have no sidebar and so had no menu on a
  phone: the sidebar's links, then the `llms.txt` button and the theme switch
  (`src/components/Header.astro`). On every page, the menu's bottom row is pinned to the bottom of
  the pane, and GitHub leaves it for the footer.
- An `llms.txt` button in the header, on every page and in the phone menu, leading to a new Use
  with AI tools page that lists the `llms.txt` files and what each holds. The Deploying page's
  section on those files moves there.
- A live demo at <https://starlight-starter.merfolkjs.com>, built from `main` by Cloudflare Pages' Git
  integration. The template still carries no deploy workflow or host configuration.
- Starlight 0.43 documentation starter on Astro 7, with Mermaid diagrams drawn by
  astro-mermaid-kit 0.1 at its defaults: the `neutral` palette, captions, the Enlarge dialog and
  the source view, following Starlight's theme switch. The kit's Mermaid grammar is registered with
  Expressive Code.
- Pages: home, Getting started, Writing diagrams (with a `<MermaidDiagram>` example in MDX),
  Customizing, a diagram gallery of 26 diagram types, and Deploying. `site` is a placeholder.
- Mermaid validation in markdownlint with `@mermaid-lint/markdownlint`, and diagram formatting in
  Prettier with `@mermaid-lint/prettier-plugin`. The kit's build-time validation is off, with the
  steps to turn it on in Customizing.
- Type-aware ESLint, `astro check`, typos, knip, build-output tests against `dist/`, Playwright
  smoke tests in Chromium, and a `pnpm verify` script that runs them all.
- GitHub Actions CI with a single required `ci` check, CodeQL, Dependabot, a Husky pre-commit hook
  with lint-staged, and issue and pull request templates.
- README, contributor and agent docs, security policy and code of conduct.
- `/llms.txt`, `/llms-full.txt` and `/llms-small.txt` for AI tools, written by starlight-llms-txt.
  Each diagram comes out once, as its `mermaid` source, and heading anchor links are left out.

[Unreleased]: https://github.com/merfolk-js/starlight-mermaid-starter/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/merfolk-js/starlight-mermaid-starter/releases/tag/v0.1.0
