import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
export default defineConfig({
  site: 'https://bight.example', trailingSlash: 'always', integrations: [sitemap()],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' }, build: { inlineStylesheets: 'auto' }, devToolbar: { enabled: false },
  vite: { build: { chunkSizeWarningLimit: 900 } },
});
