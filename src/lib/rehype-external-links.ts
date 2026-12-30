// From mermaidlint.com's docs (jasonworden/mermaid-lint, docs-site/src/rehype-external-links.ts).
// To keep readers in the same tab, remove `rehypePlugins` from astro.config.ts and delete this file.
import { NEW_TAB } from './new-tab';

/** A rehype transformer: unified's `Transformer`, without depending on unified directly. */
type Transformer<Tree> = (tree: Tree) => void;

/** The part of a hast node this plugin reads: elements and their children. */
interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/**
 * Whether `href` leaves the site: an absolute http(s) URL on another host.
 * Relative links, anchors and links back to `siteHost` stay in the tab.
 */
function isExternal(href: string, siteHost: string): boolean {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).host !== siteHost;
  } catch {
    return false;
  }
}

/**
 * Opens every external link in the docs in a new tab: `target="_blank"`, and
 * `noopener` added to whatever `rel` the link already has. Runs on every page
 * Astro renders from Markdown or MDX. Links outside the content (the header's
 * GitHub icon, the footer, the home page's hero) take `NEW_TAB` where they are
 * rendered.
 */
export function rehypeExternalLinks(options: { site: string }): Transformer<HastNode> {
  const siteHost = new URL(options.site).host;
  const visit = (node: HastNode): void => {
    const href = node.properties?.href;
    if (
      node.type === 'element' &&
      node.tagName === 'a' &&
      typeof href === 'string' &&
      isExternal(href, siteHost)
    ) {
      const props = node.properties ?? {};
      const rel = Array.isArray(props.rel)
        ? props.rel.map(String)
        : typeof props.rel === 'string'
          ? props.rel.split(/\s+/).filter(Boolean)
          : [];
      if (!rel.includes('noopener')) rel.push('noopener');
      props.target = NEW_TAB.target;
      props.rel = rel;
      node.properties = props;
    }
    for (const child of node.children ?? []) visit(child);
  };
  return (tree) => {
    visit(tree);
  };
}
