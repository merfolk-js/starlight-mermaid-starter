import css from '@eslint/css';
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';
import baselineJs from 'eslint-plugin-baseline-js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: ['.astro/**', 'dist/**', 'node_modules/**', 'test-results/**', 'playwright-report/**'],
  },
  {
    // Kept to JavaScript and TypeScript, so these rules don't run on CSS, which they can't parse.
    files: ['**/*.{js,mjs,ts}'],
    // Type-aware rules (floating promises, unsafe `any`, ...) read types through the project service.
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // Plain JS has no types to check, so the type-aware rules would only report `any`.
    files: ['**/*.{js,mjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    // The browser support target, Baseline Widely available: flags JavaScript features outside it
    // in src/, where the theme switch's script is. Config files, scripts/ and tests run in Node,
    // where Baseline doesn't apply. See "Browser support" on the Customizing page.
    files: ['src/**/*.ts'],
    plugins: { 'baseline-js': baselineJs },
    rules: {
      'baseline-js/use-baseline': [
        'error',
        {
          available: 'widely',
          // Also check Web APIs and built-in methods, with type information where it's available.
          includeWebApis: { preset: 'auto' },
          includeJsBuiltins: { preset: 'auto' },
        },
      ],
    },
  },
  {
    // The same target for CSS, in .css files. <style> blocks in .astro files aren't checked:
    // @eslint/css reads only .css files.
    files: ['**/*.css'],
    language: 'css/css',
    plugins: { css },
    rules: {
      'css/use-baseline': ['error', { available: 'widely' }],
    },
  },
  eslintConfigPrettier,
);
