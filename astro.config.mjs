// @ts-check
import { defineConfig } from 'astro/config';

// Deployed as a GitHub Pages project site: https://emreberka.github.io/skilldisplay/
export default defineConfig({
  site: 'https://emreberka.github.io',
  base: '/skilldisplay',
  output: 'static',
  build: {
    // Stylesheets always as files, never inline <style>: required by the CSP's style-src 'self'.
    inlineStylesheets: 'never',
  },
  vite: {
    build: {
      // Never inline scripts or assets into the HTML: keeps a strict
      // Content Security Policy possible (BACKLOG task 16).
      assetsInlineLimit: 0,
    },
  },
});
