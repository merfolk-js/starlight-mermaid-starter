// Types for the two Starlight modules that src/components/Footer.astro imports. Starlight makes
// them at build time and ships no types for them.

/** The Starlight options from astro.config.ts, with their defaults filled in. */
declare module 'virtual:starlight/user-config' {
  const config: import('@astrojs/starlight/types').StarlightConfig;
  export default config;
}

/** The site title in use: `SiteTitle` in `components`, or Starlight's own. */
declare module 'virtual:starlight/components/SiteTitle' {
  const SiteTitle: typeof import('@astrojs/starlight/components/SiteTitle.astro').default;
  export default SiteTitle;
}
