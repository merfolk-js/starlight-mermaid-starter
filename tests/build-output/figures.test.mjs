import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { count, diagramSources, mermaidFences, readBuilt } from './helpers.mjs';

const galleryMarkdown = fs.readFileSync(
  new URL('../../src/content/docs/gallery.md', import.meta.url),
  'utf8',
);
const fences = mermaidFences(galleryMarkdown);

describe('gallery figures', () => {
  const html = readBuilt('gallery/index.html');

  it('has a figure for every fence on the page', () => {
    expect(fences.length).toBe(26);
    expect(count(html, /<div class="mermaid-figure not-content">/g)).toBe(fences.length);
    expect(count(html, /<pre class="mermaid" data-diagram="/g)).toBe(fences.length);
  });

  it('gives every figure an Enlarge button, a hidden source and a caption', () => {
    expect(
      count(html, /<button type="button" class="mermaid-enlarge"[^>]*aria-label="Enlarge /g),
    ).toBe(fences.length);
    expect(count(html, /<div class="mermaid-source" hidden>/g)).toBe(fences.length);
    expect(count(html, /<p class="mermaid-caption not-content">/g)).toBe(fences.length);
  });

  it('highlights the source with Expressive Code as Mermaid', () => {
    expect(count(html, /<div class="mermaid-source" hidden><div class="expressive-code">/g)).toBe(
      fences.length,
    );
    expect(count(html, /<pre data-language="mermaid">/g)).toBe(fences.length);
  });

  it('captions each diagram with its type, linked to the Mermaid docs', () => {
    expect(html).toMatch(
      /<p class="mermaid-caption not-content">A Mermaid <a href="https:\/\/mermaid\.js\.org\/syntax\/flowchart\.html"[^>]*><code[^>]*>flowchart<\/code><\/a>/,
    );
  });

  it('keeps every diagram source exactly as the fence holds it', () => {
    expect(diagramSources(html)).toEqual(fences);
  });

  // Mindmap levels are set by indentation alone, so a lost or changed space changes the diagram.
  it('keeps the indentation of the mindmap', () => {
    const mindmap = fences.find((source) => source.startsWith('mindmap'));
    expect(mindmap).toMatch(/\n {8}Five sites/);
    expect(diagramSources(html)).toContain(mindmap);
  });
});

describe('MermaidDiagram in MDX', () => {
  const html = readBuilt('writing-diagrams/index.html');

  it('builds the same figure as a fence', () => {
    const sources = diagramSources(html);
    // The fence and the component draw the same diagram; the accTitle example is a plain code block.
    expect(sources).toEqual([
      'flowchart LR\n    Draft --> Review --> Publish',
      'flowchart LR\n    Draft --> Review --> Publish',
    ]);
    expect(count(html, /<div class="mermaid-figure not-content">/g)).toBe(2);
  });

  it("draws the component's source view with Expressive Code like the fence's", () => {
    const sources = [...html.matchAll(/<div class="mermaid-source" hidden>(.*?)<\/pre>/gs)].map(
      ([block]) => block,
    );
    expect(sources).toHaveLength(2);
    for (const block of sources) {
      expect(block).toContain('<div class="expressive-code">');
      expect(block).toContain('<pre data-language="mermaid">');
    }
  });
});

describe('style guide figures', () => {
  it('draws a fence, a fence in a tab and the component on Diagrams', () => {
    const html = readBuilt('style-guide/diagrams/index.html');
    expect(diagramSources(html)).toEqual([
      'flowchart LR\n    Write --> Check --> Publish',
      'flowchart LR\n    Hidden["Hidden tab"] --> Shown["Drawn at full size"]',
      'flowchart LR\n    Code --> Diagram',
    ]);
    expect(count(html, /<div class="mermaid-figure not-content">/g)).toBe(3);
    expect(count(html, /<p class="mermaid-caption not-content">/g)).toBe(3);
  });

  it.each([
    'style-guide/index.html',
    'style-guide/markdown/index.html',
    'style-guide/code-blocks/index.html',
    'style-guide/components/index.html',
  ])('draws no diagram on %s', (page) => {
    expect(count(readBuilt(page), /<pre class="mermaid"/g)).toBe(0);
  });
});
