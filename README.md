# starlight-mermaid-starter

[![ci](https://github.com/merfolk-js/starlight-mermaid-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/merfolk-js/starlight-mermaid-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Live demo: [merfolk-starlight-starter.jasonworden.com](https://merfolk-starlight-starter.jasonworden.com)**, deployed from `main`.

A [Starlight](https://starlight.astro.build/) documentation starter with
[Mermaid](https://mermaid.js.org/) diagrams. Write a `mermaid` fence in Markdown or MDX. The build
turns it into a captioned figure, and the browser draws it in Starlight's current light or dark
theme, with an Enlarge button and a button that shows its source. The same fence is validated and
formatted before it can ship.

```mermaid
flowchart LR
    Fence["mermaid fence in Markdown"] --> Lint["markdownlint and Prettier check the source"]
    Lint --> Build["the build makes a figure and a caption"]
    Build --> Draw["the browser draws it in the current theme"]
```

The diagrams are drawn by [astro-mermaid-kit](https://github.com/merfolk-js/mermaid-kit). Its
Starlight plugin,
[starlight-mermaid](https://github.com/merfolk-js/mermaid-kit/tree/main/packages/starlight-mermaid),
sets it up in one line in `astro.config.ts`:

```ts
plugins: [starlightMermaid({ palette })],
```

## Use this template

[Create a repository from this template](https://github.com/merfolk-js/starlight-mermaid-starter/generate),
or select **Use this template** on GitHub. Then:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
pnpm install
pnpm dev
```

`pnpm build` writes the static site to `dist/`, and `pnpm preview` serves it.

It needs Node 22.23.4+, 24.16+ or 26.3+ (26 is the default, in `.node-version`) and pnpm 10 (see
`engines` and `packageManager` in `package.json`).

After creating your repository, replace the template's details with your own:

- `astro.config.ts`: `site` is the template's demo address, `https://merfolk-starlight-starter.jasonworden.com`. Set
  it to your site's address before you deploy. Change the Starlight `title`, the GitHub link in `social`, the `sidebar` and
  the `description` passed to `starlightLlmsTxt()`, and the `og:image:alt` text in `head`.
- `public/favicon.svg`: your icon; then run `pnpm icons` to redraw `favicon.ico` and the PNG icons
  from it. `public/site.webmanifest`: `name` and `short_name`.
- `public/og-card.png`: the 1200 by 630 share card that link previews show.
- `src/content/docs/`: the pages.
- `package.json`: `name`, `version`, `description` and `repository`.
- `LICENSE`: the copyright holder.
- `.github/CODEOWNERS`: your user or team.
- `SECURITY.md`, `.github/ISSUE_TEMPLATE/config.yml` and `CODE_OF_CONDUCT.md`: the reporting and
  contact links.
- `CHANGELOG.md`: clear the template's entries.
- `.github/workflows/release.yml`: runs only in this template's repository. Set your repository's
  name in its `if` to release your own site the same way (see CONTRIBUTING.md), or delete it.
- `README.md`: the title and the CI badge URL.

## What's included

- **Diagrams:** `starlightMermaid()`, astro-mermaid-kit's Starlight plugin, with the `rose-teal`
  palette and the default captions, the Enlarge dialog and the source view. The theme switch drives
  the light and dark palettes. `@merfolk-js/starlight-mermaid` is the one package it needs: the
  plugin brings the kit with it. The plugin gives Expressive Code the kit's Mermaid grammar, so diagram
  source is highlighted, and the `<MermaidDiagram>` component's source view is drawn by Expressive Code too,
  matching fences.
- **Look:** a small theme on top of Starlight's (`src/styles/`), a header wordmark, a
  one-button theme switch, a home page hero and a footer with the logo, credits and a few of
  the site's links (`src/components/`), and a favicon. The Customizing page says how to change or remove each.
- **Search and link previews:** a share card on every page (`og:image`, with its size and alt
  text), a favicon set with a web manifest drawn from one SVG by `pnpm icons`, a `robots.txt` that
  names Starlight's sitemap, and a 404 page kept out of search results.
- **Content:** a home page, Getting started, Writing diagrams (fences, the `<MermaidDiagram>`
  component in MDX, the lightbox and source view, accessible titles), Customizing, a diagram
  gallery with one diagram of each type, and Deploying.
- **Validation:** [`@mermaid-lint/markdownlint`](https://github.com/jasonworden/mermaid-lint) runs
  inside `markdownlint-cli2`, so a diagram with a syntax error fails the lint step. The kit's
  build-time validation is off; the Customizing page says how to turn it on.
- **AI-readable docs:** [starlight-llms-txt](https://delucis.github.io/starlight-llms-txt/) writes
  `/llms.txt`, `/llms-full.txt` and `/llms-small.txt`, with each diagram as its `mermaid` source.
  Under each page's title, **Copy page** and **View Markdown** copy and open that page as Markdown.
- **Formatting:** Prettier with `@mermaid-lint/prettier-plugin`, which lays out diagram source.
- **Browser support:** [Baseline](https://web.dev/baseline) Widely available. ESLint flags CSS
  and JavaScript features outside it, and the build adds the CSS fallbacks it needs. The
  Customizing page says how to change it.
- **Checks:** type-aware ESLint for the config, script and test files, `astro check`, build-output tests
  (Vitest) that inspect the built HTML and CSS, Playwright smoke tests in Chromium with an
  axe-core accessibility check in both themes, a
  [typos](https://github.com/crate-ci/typos) spell check and knip.
- **Automation:** a Husky pre-commit hook that runs lint-staged on staged files, GitHub Actions CI
  with one required `ci` check, CodeQL and Dependabot.

There is no deploy workflow: the site is static, so pick any host. See the Deploying page.

## Scripts

| Script                   | What it does                                                       |
| ------------------------ | ------------------------------------------------------------------ |
| `pnpm dev`               | Starts the Astro dev server.                                       |
| `pnpm build`             | Builds the static site into `dist/`.                               |
| `pnpm preview`           | Serves the built `dist/` locally.                                  |
| `pnpm check`             | Runs `astro check` (types and Astro diagnostics).                  |
| `pnpm format`            | Formats everything with Prettier, including diagram source.        |
| `pnpm format:check`      | Fails if anything is unformatted.                                  |
| `pnpm lint`              | Runs every `lint:*` script below.                                  |
| `pnpm lint:code`         | Runs ESLint on JS, TS and CSS files.                               |
| `pnpm lint:markdown`     | Runs markdownlint, including Mermaid syntax validation.            |
| `pnpm lint:spelling`     | Runs typos over the repository (needs `brew bundle`).              |
| `pnpm lint:unused`       | Runs knip: unused files, dependencies and exports.                 |
| `pnpm lint:workflows`    | Runs actionlint and zizmor on `.github/` (needs `brew bundle`).    |
| `pnpm test:build-output` | Checks the HTML and CSS in `dist/` (run `pnpm build` first).       |
| `pnpm test:e2e`          | Runs the browser smoke tests in Chromium (run `pnpm build` first). |
| `pnpm verify`            | Runs every check above in order. CI runs the same checks.          |

typos, actionlint and zizmor are not on npm. `brew bundle` installs them from the `Brewfile`; on
other systems, see their install guides. `pnpm exec playwright install chromium` installs the
browser for `pnpm test:e2e`.

## Related projects

- [astro-mermaid-kit](https://github.com/merfolk-js/mermaid-kit) draws the diagrams. Its
  README documents every option; this template links to it rather than repeating it. Problems with
  how a diagram, caption, Enlarge or the source view behaves belong in its issue tracker.
- [astro-mermaid-starter](https://github.com/merfolk-js/astro-mermaid-starter) is the sibling
  template for a plain Astro content site, with its own layout, Tailwind and the kit's `rose-teal`
  palette. Choose it for a site that is not documentation; choose this one for docs with
  Starlight's sidebar, search and theme switch.
- [mermaid-lint](https://github.com/jasonworden/mermaid-lint) provides the markdownlint rule and
  the Prettier plugin. Wrong or missing diagnostics belong in its issue tracker.

## License

[MIT](LICENSE). Notices for work from other projects are in
[THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES): keep that file in a site built from this template.
