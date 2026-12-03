// Astro configuration for the QuickForma migration (Stage 10-20%).
// The legacy Vite SPA shell (index.html, src/main.tsx, src/App.tsx) was removed on 2026-12-03; vite.config.ts remains for vitest.
// This config uses a SEPARATE source directory (./astro) and a SEPARATE output directory
// (./dist-astro) so the two builds never overwrite each other. public/ is shared (read-only copy).
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import postbuild from './astro/integrations/postbuild.mjs';

export default defineConfig({
  site: 'https://www.quickforma.com',
  srcDir: './astro',
  outDir: process.env.ASTRO_OUT_DIR || './dist-astro',
  // Existing production URLs have no trailing slash (e.g. /tools/roi-calculator).
  trailingSlash: 'never',
  build: { format: 'directory' },
  integrations: [react(), postbuild()],
  devToolbar: { enabled: false },
});
