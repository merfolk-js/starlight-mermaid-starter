---
title: Getting started
description: Create a documentation site from this template, run it locally and build it.
---

## Use this template

On GitHub, open the
[template repository](https://github.com/merfolk-js/starlight-mermaid-starter) and select
**Use this template**, then **Create a new repository**. GitHub copies every file into a new
repository of yours, without the template's history.

Then clone your repository:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
```

## Install

You need Node 22.23.4 or later on the 22 line, 24.16 or later on the 24 line, or 26.3 or later.
`.node-version` holds the default, 26. You also need pnpm 10, the version in `packageManager` in
`package.json`.

```bash
pnpm install
```

Installing also sets up a pre-commit hook that formats and lints the files you stage.

## Run the dev server

```bash
pnpm dev
```

Open the address it prints, usually `http://localhost:4321/`. Pages reload when you save.

## Build

```bash
pnpm build
pnpm preview
```

`pnpm build` writes a static site to `dist/`. `pnpm preview` serves that folder so you can check
it before you deploy.

## Make it yours

Change these before you publish:

- `astro.config.ts`: `site` is the template's demo address (`https://merfolk-starlight-starter.jasonworden.com`). Set
  it to your site's address. Change the Starlight `title`, the GitHub link in `social`, and the `sidebar`.
- `src/content/docs/`: replace these pages with your own.
- `package.json`: `name`, `version`, `description` and `repository`.
- `LICENSE`, `.github/CODEOWNERS`, `SECURITY.md`, `CODE_OF_CONDUCT.md` and
  `.github/ISSUE_TEMPLATE/config.yml`: the copyright holder, owner and contact links.
- `CHANGELOG.md`: clear the template's entries.
- `public/favicon.svg`: your own icon, and the header wordmark. See
  [Logo and favicon](../customizing/#logo-and-favicon).

## Check your work

```bash
pnpm verify
```

It runs the format check, the linters (Mermaid syntax included), `astro check`, a build, the
build-output tests and the browser smoke tests. CI runs the same checks. The browser tests need
Chromium once: `pnpm exec playwright install chromium`.
