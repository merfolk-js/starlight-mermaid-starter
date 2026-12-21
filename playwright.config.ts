import { defineConfig, devices } from '@playwright/test';

// Not Astro's 4321, nor the next few ports `astro dev` moves to when 4321 is taken, so a running
// dev server is never mistaken for the build under test.
const port = 4391;

// Browser smoke tests for what only runs in a browser: diagrams drawing, the theme switch, Enlarge
// and the source view, and axe-core's accessibility check of the pages as drawn. They run against `astro preview`, so run `pnpm build` first.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    // Start every test in the light theme, whatever the machine's setting.
    colorScheme: 'light',
    trace: 'on-first-retry',
  },
  webServer: {
    // Astro 7 moves `astro preview` to the background when it detects a coding agent, which makes
    // the command exit at once. `--ignore-lock` keeps it in the foreground, where Playwright can
    // stop it when the run ends.
    command: `pnpm preview --port ${port} --ignore-lock`,
    url: `http://localhost:${port}/`,
    reuseExistingServer: false,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
