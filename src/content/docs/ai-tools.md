---
title: Use with AI tools
description: The plain-text copies of these docs that the build writes for AI tools, how to copy one page, and how a diagram comes out in them.
---

## Read these docs from an AI tool

The build writes the site's pages as plain text, following the [llms.txt](https://llmstxt.org/)
convention, so an AI tool can read the docs without the page around them. Every diagram in them
is its `mermaid` source, so a model can read and reuse it.

| File                                   | What it holds                                                              |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [`/llms.txt`](../llms.txt)             | The index: the site's title and description, with links to the other two.  |
| [`/llms-full.txt`](../llms-full.txt)   | Every page as Markdown.                                                    |
| [`/llms-small.txt`](../llms-small.txt) | The same, without notes, tips and `<details>`, for a small context window. |

Give a tool `/llms.txt` and let it pick, or paste the one file the task needs. The `llms.txt`
button in the header leads here from every page.

## Copy one page

Two boxes sit under each page's title. **Copy page** copies the page as Markdown, to paste into an
AI tool, and **View Markdown** opens the same text. It is at the page's address with `.md` in place
of the last slash: this page's is [`/ai-tools.md`](../ai-tools.md). Each page's `<head>` links it as
`rel="alternate"`, so a tool can find it.

The text is the page's source, with its title and description on top, links to this site made
absolute and the imports of an MDX page left out. An MDX page keeps its component tags. The home
page and the 404 page have no Markdown version.

## How the files are made

[starlight-llms-txt](https://delucis.github.io/starlight-llms-txt/) writes them. Change the
description it uses with the `description` option in `astro.config.ts`. Its links are built from
`site`, so set that first: see [Set `site`](../deploying/#set-site).

Each diagram is in the page twice: `pre.mermaid`, which the browser draws, and the hidden source
view. `customSelectors` in `astro.config.ts` leaves out `pre.mermaid`, so the source view is the copy
that reaches the files. A diagram with no source view is left out of them: `lightbox: false` or
`sourceView: false` in `starlightMermaid()` does that to every diagram, and `lightbox={false}` or
`sourceView={false}` on a `<MermaidDiagram>` to that one.

The Markdown versions of single pages come from `src/pages/[...slug].md.ts` and
`src/lib/page-markdown.ts`, not from the plugin.

## Removing the buttons

To drop the two boxes under the title, remove `PageTitle` from `components` in `astro.config.ts` and
delete `src/components/PageTitle.astro` and `src/scripts/page-actions.ts`. The Markdown versions
stay. To stop writing them too, delete `src/pages/[...slug].md.ts` and `src/lib/page-markdown.ts`,
and the part of `src/lib/route-data.ts` that links them.

To keep the files but drop the header button, remove `SocialIcons` from `components` in
`astro.config.ts` and delete `src/components/SocialIcons.astro`. To stop writing the files, also
remove `starlightLlmsTxt()` from `plugins` and this page.
