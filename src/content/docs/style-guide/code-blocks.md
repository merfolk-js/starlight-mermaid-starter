---
title: Code blocks
description: How the site draws code blocks, with titles, highlighted, inserted and deleted lines, diffs, terminal frames and highlighted Mermaid source.
---

Starlight draws code blocks with Expressive Code: the frames, titles and line markers below are its
own. This starter adds its own colours, Mermaid highlighting, and the dotted outline on inline code
shown on [Markdown](../markdown/#text).

## Title and highlighted line

**Starter:** a dark and a light code theme in the logo's hues, on the theme's surface colour.
[Customizing](../../customizing/#code-blocks) says how to change them.

```ts title="astro.config.ts" {5}
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [starlight({ title: "Docs" })],
});
```

## Inserted and deleted lines

```js del={1} ins={2}
const title = "My docs";
const title = "Docs";
```

## Diff

```diff
 sidebar: [
   'gallery',
+  'style-guide',
-  'old-page',
 ],
```

## Terminal frame

A shell command is drawn in a terminal frame:

```sh
pnpm dev
```

## Mermaid source

**Starter:** the kit's Mermaid grammar, added to Expressive Code.

A `mermaid` fence becomes a diagram, so Mermaid source is shown where it is quoted: here, a fence
inside a Markdown code block. Each diagram's source view, the `</>` button on
[Diagrams](../diagrams/#figures), is highlighted the same way.

````md
```mermaid
flowchart LR
    Draft --> Publish
```
````
