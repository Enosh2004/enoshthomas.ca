// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://enoshthomas.ca',
  build: {
    // Keep CSS in external files so the CSP can use style-src 'self' with no inline styles.
    inlineStylesheets: 'never',
  },
});
