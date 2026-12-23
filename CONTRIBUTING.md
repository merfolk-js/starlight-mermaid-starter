# Contributing

Thanks for helping improve starlight-mermaid-starter. This project follows the
[Code of Conduct](CODE_OF_CONDUCT.md).

## Scope

The template shows one Starlight setup for documentation with Mermaid diagrams, and it is meant to
stay small. These are out of scope: personal content, a custom theme, a search provider other than
Starlight's, a blog, RSS, i18n, analytics, deploy workflows, and cross-browser or
visual-regression testing. Bug fixes, accuracy and clarity improvements to the pages, and keeping
the setup current with Astro, Starlight, Mermaid, astro-mermaid-kit and mermaid-lint are welcome.
So are fixes to the search and link-preview basics every site needs: page titles and descriptions,
the share card, the icons, `robots.txt` and the sitemap.
For anything larger, open an issue first.

Problems with how diagrams are drawn, captioned, enlarged or shown as source belong in the
[astro-mermaid-kit repository](https://github.com/merfolk-js/astro-mermaid-kit/issues). Problems
with Mermaid diagnostics or formatting belong in the
[mermaid-lint repository](https://github.com/jasonworden/mermaid-lint/issues).

## Set up

You need Node 26 (the default, in `.node-version`; 22.23.4+ and 24.16+ also work) and pnpm 10.
Node 25 and later no longer bundle Corepack: run `npm install --global corepack@latest` and then
`corepack enable` to use the pnpm version pinned in `packageManager`, or install pnpm 10 any other
way.

The spelling and workflow checks use [typos](https://github.com/crate-ci/typos),
[actionlint](https://github.com/rhysd/actionlint) and [zizmor](https://docs.zizmor.sh), which are
not on npm; `brew bundle` installs them. The browser smoke tests run in Chromium through
Playwright. Install it once:

```bash
pnpm install
brew bundle
pnpm exec playwright install chromium
pnpm dev
```

`pnpm install` also sets up a Husky pre-commit hook that runs lint-staged: Prettier and ESLint fix
the staged files, and markdownlint checks the Markdown when any is staged. Spelling, `astro check`
and the tests run in `pnpm verify` and CI.

## Make a change

1. Fork the repository and create a branch from `main`.
2. Make the change, with tests for new or changed behavior. See [AGENTS.md](AGENTS.md) for the
   layout and conventions.
3. Run `pnpm format` if the format check fails, then `pnpm verify`. It runs the format check, lint,
   `astro check`, a build, the build-output tests and the browser smoke tests, which are the same
   checks CI runs.
4. Add a line under Unreleased in [CHANGELOG.md](CHANGELOG.md) for user-visible changes.
5. Open a pull request and fill in the template. Pull requests are squash-merged and need the `ci`
   check to pass.

Commit messages and pull request titles should say what changed in the imperative mood, with a
[Conventional Commits](https://www.conventionalcommits.org/) prefix (`feat:`, `fix:`, `docs:`,
`chore:`).

## Releasing

In one pull request, bump `version` in `package.json` and rename the Unreleased section of
[CHANGELOG.md](CHANGELOG.md) to `[<version>] - <date>`, with a new empty Unreleased above it and
updated links at the bottom. Once it merges, the `release` workflow tags the merge commit
`v<version>` and creates a GitHub Release with that section as its notes.

## Reporting problems

- Bugs and feature ideas: use the issue templates.
- Security issues: follow [SECURITY.md](SECURITY.md). Do not open a public issue.
