import { describe, expect, it } from 'vitest';
import { count, readBuilt } from './helpers.mjs';

describe('llms.txt files', () => {
  it('links the full and abridged sets from llms.txt with absolute URLs', () => {
    const index = readBuilt('llms.txt');
    expect(index).toMatch(/^# Starlight Mermaid Starter\n\n> /);
    expect(index).toContain('(https://merfolk-starlight-starter.jasonworden.com/llms-full.txt)');
    expect(index).toContain('(https://merfolk-starlight-starter.jasonworden.com/llms-small.txt)');
  });

  for (const file of ['llms-full.txt', 'llms-small.txt']) {
    describe(file, () => {
      const text = readBuilt(file);

      it('has each gallery diagram once, as a mermaid fence', () => {
        const gallery = readBuilt('gallery/index.html');
        const figures = count(gallery, /<pre class="mermaid"/g);
        const start = text.indexOf('\n# Diagram gallery');
        const end = text.indexOf('\n# ', start + 1);
        const section = text.slice(start, end === -1 ? undefined : end);
        expect(start).toBeGreaterThan(-1);
        expect(count(section, /^```mermaid$/gm)).toBe(figures);
      });

      it('leaves out the drawn copy and the heading anchor links', () => {
        expect(text).not.toContain('Section titled');
        // The drawn copy would come out as a fence with no language.
        expect(text).not.toMatch(/^```\n(?:flowchart|sequenceDiagram|classDiagram)\b/m);
      });
    });
  }
});

describe('llms.txt link', () => {
  it('puts the llms.txt button in the header of every page, leading to Use with AI tools', () => {
    for (const page of ['index.html', 'getting-started/index.html', 'gallery/index.html']) {
      expect(readBuilt(page)).toMatch(/<a href="\/ai-tools\/" class="llms-link[^"]*"/);
    }
  });

  it('lists the three files on the Use with AI tools page', () => {
    const page = readBuilt('ai-tools/index.html');
    for (const file of ['llms.txt', 'llms-full.txt', 'llms-small.txt']) {
      expect(page).toContain(`href="../${file}"`);
    }
  });
});
