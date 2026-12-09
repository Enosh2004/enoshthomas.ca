// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // The public URL, used for canonical links, Open Graph images and the sitemap.
  // Until the domain is attached, set SITE_URL in Cloudflare Pages to the
  // pages.dev address so share previews work there.
  site: process.env.SITE_URL ?? 'https://enoshthomas.ca',
  integrations: [sitemap()],
  build: {
    // Keep CSS in external files so the CSP can use style-src 'self' with no inline styles.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Never inline scripts, fonts or images as inline code or data: URIs,
      // so the CSP can stay script-src 'self' / font-src 'self'.
      assetsInlineLimit: 0,
    },
  },
});
