---
title: Overview
description: What the style guide shows, and what this starter adds on top of Starlight, with a link to where each addition can be seen.
sidebar:
  label: Overview
---

These pages show how this site draws each part of a docs page, so you can see the look in both
themes before you start from the template. Switch the theme in the header to compare.

Most of what you see is Starlight's own: see [Starlight's docs](https://starlight.astro.build/).
Where this starter adds or changes something, a line under the heading starts with **Starter:**,
like this:

**Starter:** an example of the marker.

## What this starter adds

| Addition                                                                     | Where to see it                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Diagram figures with a generated caption                                     | [Diagrams](diagrams/#figures)                                            |
| Enlarge and source buttons on each diagram                                   | [Diagrams](diagrams/#figures)                                            |
| A diagram palette that follows the light and dark theme                      | [Diagrams](diagrams/#light-and-dark-palettes)                            |
| Diagrams drawn in tabs that start hidden, and the `MermaidDiagram` component | [Diagrams](diagrams/#in-a-tab)                                           |
| The site's own code colours, in both themes                                  | [Code blocks](code-blocks/#title-and-highlighted-line)                   |
| Mermaid highlighting in code blocks                                          | [Code blocks](code-blocks/#mermaid-source)                               |
| Serif running text, dotted inline code, quieter link underlines              | [Markdown](markdown/#text)                                               |
| Rounded headings with room before the link icon                              | [Markdown](markdown/#headings)                                           |
| Roomier tabs, rounder cards and link cards                                   | [Components](components/)                                                |
| Links to other sites open in a new tab                                       | [Markdown](markdown/#text)                                               |
| The header wordmark and the one-button light and dark switch                 | The header of every page                                                 |
| The **llms.txt** button                                                      | The header; [Use with AI tools](../ai-tools/)                            |
| **Copy page** and **View Markdown**                                          | Under each page's title; [Use with AI tools](../ai-tools/#copy-one-page) |
| The fading line under the title and over the footer                          | Every page with a sidebar                                                |
| The logo, credits and two columns of links in the footer                     | The footer of every page                                                 |
| The sidebar's list and the phone "On this page" bar                          | The sidebar, and the top of a page on a phone                            |
| The search dialog's rows, highlighted matches and pages to start from        | Search, in the header of every page                                      |
| A phone menu on the home and 404 pages                                       | [The home page](../) on a phone                                          |

Some additions are not on a page:

- A diagram with a syntax error fails the lint step, and Prettier lays out diagram source:
  [Checking a diagram](../writing-diagrams/#checking-a-diagram).
- A share card and a favicon set: [Customizing](../customizing/#share-card).
- A `robots.txt` that names the sitemap: [Deploying](../deploying/#set-site).
