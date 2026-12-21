---
title: Markdown
description: How the site draws headings, running text, links, lists, quotes, rules, tables, footnotes and images, in the light and the dark theme.
---

How the site draws each Markdown element. A **Starter:** line under a heading marks what this
starter changes; the rest is Starlight's own. The [overview](../) lists every addition.

## Text

**Starter:** the serif running text, the dotted outline on inline code, the quieter link
underline, and links to other sites opening in a new tab.

A paragraph of running text, set in the serif face, with `inline code`, **bold**, _italic_,
**_bold italic_** and ~~strikethrough~~. A link to another page, [Writing diagrams](../../writing-diagrams/),
and a link to another site, [Starlight](https://starlight.astro.build/).

A second paragraph, to show the space between paragraphs, with keys: <kbd>Ctrl</kbd> + <kbd>C</kbd>.

## Headings

**Starter:** the rounded face, and more room before each heading's link icon.

The page title is the only first-level heading. The levels below it look like this.

### Third level

#### Fourth level

##### Fifth level

###### Sixth level

## Lists

An unordered list:

- Write a diagram.
- Check it.
  - `pnpm format` lays it out.
  - `pnpm lint:markdown` reports any syntax error.
- Publish it.

An ordered list:

1. Draft the page.
2. Review it.
   1. Read it in the light theme.
   2. Read it in the dark theme.
3. Merge it.

A task list:

- [x] Add a page
- [x] Add it to the sidebar
- [ ] Ship it

## Block quote

> A block quote, for a passage quoted from somewhere else.
>
> It can hold more than one paragraph, and `inline code`.

## Horizontal rule

Text above the rule.

---

Text below the rule.

## Table

| Command              | Purpose                                         |
| -------------------- | ----------------------------------------------- |
| `pnpm dev`           | Dev server.                                     |
| `pnpm build`         | Build to `dist/`.                               |
| `pnpm lint:markdown` | markdownlint, with Mermaid validation.          |
| `pnpm verify`        | Everything CI runs. Run it before opening a PR. |

## Image

![The template's share card: its name and a short tagline beside the logo.](/og-card.png)

## Footnote references

The notes themselves are listed under "Footnotes" at the end of the page.

A sentence with a footnote.[^1] Another with a second one.[^2]

[^1]: Footnotes are listed at the end of the page, numbered in the order they are referenced.

[^2]: Each has a link back to where it is referenced.
