import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));

/** Reads a file from the built site, e.g. `readBuilt('gallery/index.html')`. */
export function readBuilt(file) {
  return fs.readFileSync(path.join(dist, file), 'utf8');
}

/** Every built file, as a path relative to dist/. */
export function builtFiles() {
  return fs
    .readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dist, path.join(entry.parentPath, entry.name)))
    .sort();
}

/** Every built HTML page, as a path relative to dist/. */
export function builtPages() {
  return builtFiles().filter((file) => file.endsWith('.html'));
}

/** Every stylesheet a page links, joined into one string. */
export function linkedCss(html) {
  return [...html.matchAll(/<link rel="stylesheet" href="\/(_astro\/[^"]+\.css)"/g)]
    .map(([, file]) => fs.readFileSync(path.join(dist, file), 'utf8'))
    .join('\n');
}

/** Counts matches of a global regular expression in `text`. */
export function count(text, pattern) {
  return (text.match(pattern) ?? []).length;
}

/** The `mermaid` fences in a Markdown file, each as the lines between its opening and closing fence. */
export function mermaidFences(markdown) {
  return [...markdown.matchAll(/^```mermaid\n(.*?)\n```$/gms)].map(([, source]) => source);
}

/** The decoded `data-diagram` attribute of each `pre.mermaid` on a page: the diagram's source. */
export function diagramSources(html) {
  return [...html.matchAll(/<pre class="mermaid" data-diagram="([^"]*)"/g)].map(([, value]) =>
    decodeEntities(value),
  );
}

/** Undoes the HTML escaping Astro applies to text and attribute values. */
export function decodeEntities(text) {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#x27;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replaceAll('&amp;', '&');
}
