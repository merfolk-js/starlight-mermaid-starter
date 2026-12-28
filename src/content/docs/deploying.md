---
title: Deploying
description: Build the site to static files, set its address, and publish the dist folder on any static host.
---

The template has no deploy workflow and no host configuration. Pick a host when you are ready;
this page covers what every host needs.

## Build output

`pnpm build` writes a static site to `dist/`: HTML, CSS, JavaScript and the search index. Any
static host can serve it. Most hosts that build from Git ask for three settings:

| Setting          | Value                            |
| ---------------- | -------------------------------- |
| Install command  | `pnpm install --frozen-lockfile` |
| Build command    | `pnpm build`                     |
| Output directory | `dist`                           |

Use the Node version in `.node-version`.

## Set `site`

`site` in `astro.config.ts` is the template's demo address, `https://merfolk-starlight-starter.jasonworden.com`. Set it
to the address your site is served from, such as `https://docs.example.org`. Starlight uses it for canonical links and the
sitemap, `robots.txt` names the sitemap's address from it, the share card's address is built from
it, and the `llms.txt` files link to their siblings with it, so a wrong value points search engines,
link previews and AI tools at the wrong address.

If the site is served from a subpath, such as `https://example.github.io/my-docs/`, also set
Astro's [`base`](https://docs.astro.build/en/reference/configuration-reference/#base) to that path
(`'/my-docs'`).

## Files for AI tools

The build also writes `/llms.txt`, `/llms-full.txt` and `/llms-small.txt`, plain-text copies of the
pages for AI tools, and a Markdown version of each page, such as `/deploying.md`.
[Use with AI tools](../ai-tools/) says what each holds and how to change them.

## Choosing a setup

Whatever reaches `main` gets deployed, so what matters is whether GitHub can stop a change that
fails the template's `ci` workflow from reaching `main`.

- **Public repository: let the host build from Git.** First require the `ci` check on `main` (a
  branch protection rule or ruleset), so only changes that pass it can merge. Then a host that
  builds from Git, such as Cloudflare Workers Builds, deploys each push to `main` with no token
  stored anywhere.
- **Private repository on GitHub Free: deploy from GitHub Actions, after `ci` passes.** GitHub Free
  can't require checks on a private repository, so a host that builds from Git would publish
  whatever lands on `main`, failing tests included. A workflow that deploys only after `ci`
  succeeds is the one gate you have, and it needs the host's API token as a repository secret.

Cloudflare Pages can also build from Git and needs no file in the repository, which suits a
repository that must stay free of host config, such as a template: this template's demo at
<https://merfolk-starlight-starter.jasonworden.com> uses it. For your own site on Cloudflare, prefer Workers.

For the reasoning behind these choices, see
[Deploying an Astro Site to Cloudflare: Which Setup, and Why](https://jasonworden.com/blog/deploying-astro-to-cloudflare/).

## Host guides

Astro keeps a guide for each common host, with its own settings and any workflow it needs:
[Deploy your Astro site](https://docs.astro.build/en/guides/deploy/).

## Before the first deploy

Run `pnpm verify`. It builds the site and runs the same checks as CI, so a deploy from a green
`main` serves a site whose diagrams have been drawn in a browser.
