import type { RehypePlugin } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightMermaid from '@merfolk-js/starlight-mermaid';
import { definePalette } from '@merfolk-js/starlight-mermaid/palettes';
import starlightLlmsTxt from 'starlight-llms-txt';
import { CODE_THEMES, TEXT_MARKERS } from './src/lib/code-theme';
import { rehypeExternalLinks } from './src/lib/rehype-external-links';

// The diagram colours: the kit's rose-teal preset, which sits with the logo's colours. `page` colours
// pie slice gaps and git label backgrounds, so the dark one is set to this site's dark background,
// `--sl-color-black` in src/styles/theme.css. Remove `palette` below for the kit's default, neutral.
const palette = definePalette({ preset: 'rose-teal', dark: { page: '#14161f' } });

// A code block's background: the theme's surface, a step off the page. Set in src/styles/theme.css.
const CODE_SURFACE = 'var(--code-surface)';

// The template's live demo. Change it to the address your site is served from. See the Deploying
// page.
const site = 'https://merfolk-starlight-starter.jasonworden.com';

// https://astro.build/config
export default defineConfig({
  site,
  vite: {
    build: {
      // The browser support target, Baseline Widely available. Without it, part of the CSS is built
      // for `esnext` and skips the prefixes and fallbacks that older Safari needs. See "Browser
      // support" on the Customizing page.
      target: 'baseline-widely-available',
    },
  },
  markdown: {
    // Links to other sites in the pages' text open in a new tab (src/lib/rehype-external-links.ts).
    rehypePlugins: [[rehypeExternalLinks as RehypePlugin, { site }]],
  },
  integrations: [
    starlight({
      title: 'Starlight Mermaid Starter',
      // The site's look: colours, fonts and small restyles of Starlight's own parts, then the
      // header's boxes, the sidebar's list and the search dialog. Remove any of the last three for
      // Starlight's own.
      customCss: [
        './src/styles/theme.css',
        './src/styles/header.css',
        './src/styles/sidebar.css',
        './src/styles/search.css',
      ],
      // The share card, shown when a link to any page is pasted into a chat app or social site.
      // Starlight sets twitter:card to summary_large_image but adds no image of its own. To use
      // your own, replace public/og-card.png (1200x630) and its alt text; see the Customizing page.
      head: [
        // Icons beside Starlight's favicon.svg, for browsers, iOS home screens and installed apps.
        // `pnpm icons` draws them from public/favicon.svg.
        { tag: 'link', attrs: { rel: 'icon', href: '/favicon.ico', sizes: '48x48' } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'link', attrs: { rel: 'manifest', href: '/site.webmanifest' } },
        {
          tag: 'meta',
          attrs: { property: 'og:image', content: new URL('/og-card.png', site).href },
        },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        {
          tag: 'meta',
          attrs: {
            property: 'og:image:alt',
            content: 'Starlight Mermaid Starter: linted, zoomable Mermaid diagrams for Starlight',
          },
        },
      ],
      // Links each page's Markdown version in its head, and keeps the 404 page out of search results
      // (src/lib/route-data.ts).
      routeMiddleware: './src/lib/route-data.ts',
      // The header wordmark, the theme switch, the home page hero and the footer, in place of
      // Starlight's, an `llms.txt` button before the social links, pages to start from in the search
      // dialog, a phone menu on the pages with no sidebar, and "Copy page" and "View Markdown" under
      // each page's title.
      components: {
        Header: './src/components/Header.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
        PageTitle: './src/components/PageTitle.astro',
        Hero: './src/components/Hero.astro',
        Footer: './src/components/Footer.astro',
        SocialIcons: './src/components/SocialIcons.astro',
        Search: './src/components/Search.astro',
      },
      // Code blocks, in the site's own colours (src/lib/code-theme.ts) rather than Starlight's
      // Night Owl, on the theme's surface colour with its hairline around them.
      expressiveCode: {
        themes: CODE_THEMES,
        // WCAG AA. The default, 5.5, would shift the themes' colours. Expressive Code still adjusts
        // one that falls below this, such as on a diff's tinted line.
        minSyntaxHighlightingColorContrast: 4.5,
        styleOverrides: {
          borderColor: 'var(--sl-color-hairline)',
          codeLineHeight: '1.7',
          codePaddingInline: '1.25rem',
          // The title bar and the terminal bar: the page's colour over the block's, with a hairline
          // between, and the accent over the tab that names the file.
          frames: {
            frameBoxShadowCssValue: 'none',
            editorBackground: CODE_SURFACE,
            terminalBackground: CODE_SURFACE,
            editorTabBarBackground: 'var(--sl-color-bg)',
            editorTabBarBorderBottomColor: 'var(--sl-color-hairline)',
            editorActiveTabBackground: CODE_SURFACE,
            editorActiveTabForeground: 'var(--sl-color-white)',
            editorActiveTabIndicatorTopColor: 'var(--sl-color-text-accent)',
            editorActiveTabIndicatorBottomColor: CODE_SURFACE,
            terminalTitlebarBackground: 'var(--sl-color-bg)',
            terminalTitlebarBorderBottomColor: 'var(--sl-color-hairline)',
            terminalTitlebarForeground: 'var(--sl-color-white)',
            terminalTitlebarDotsForeground: 'var(--sl-color-gray-3)',
            terminalTitlebarDotsOpacity: '0.6',
            inlineButtonForeground: 'var(--sl-color-text)',
          },
          textMarkers: TEXT_MARKERS,
        },
      },
      plugins: [
        // Turns every `mermaid` fence into a captioned figure, drawn in the browser in the light or
        // dark palette, with Enlarge and source buttons. It follows Starlight's theme switch, and
        // highlights Mermaid source, also in a `mermaid` fence inside a Markdown or MDX code block.
        starlightMermaid({ palette }),
        // Writes /llms.txt, /llms-full.txt and /llms-small.txt for AI tools, with links built from
        // `site`.
        starlightLlmsTxt({
          description:
            'A Starlight documentation starter where a `mermaid` code fence becomes a captioned diagram in the current theme.',
          customSelectors: {
            all: [
              // Each diagram is in the page twice: drawn from `pre.mermaid`, and as highlighted
              // source in the hidden source view. Keep the source view, which comes out as a
              // `mermaid` fence. Keep the selector unnested: the plugin checks each element
              // without its parents, so `.mermaid-figure > pre.mermaid` fails the build.
              'pre.mermaid',
              // The "Section titled" link beside each heading.
              '.sl-anchor-link',
            ],
          },
        }),
      ],
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/merfolk-js/starlight-mermaid-starter',
        },
      ],
      sidebar: [
        {
          label: 'Guides',
          items: ['getting-started', 'writing-diagrams', 'customizing', 'deploying', 'ai-tools'],
        },
        'gallery',
        {
          label: 'Style guide',
          items: [
            'style-guide',
            'style-guide/markdown',
            'style-guide/code-blocks',
            'style-guide/components',
            'style-guide/diagrams',
          ],
        },
      ],
    }),
  ],
});
