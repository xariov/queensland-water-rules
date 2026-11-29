import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { precacheServiceWorker } from './src/offline/precache.ts';

export default defineConfig({
  // Relative base so the static bundle works at any hosting path
  // (GitHub Pages project sites, custom domains, local file previews).
  base: './',
  // Emits sw.js precaching the main app shell (the demo gallery is not precached).
  plugins: [precacheServiceWorker('main')],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        demo: resolve(import.meta.dirname, 'demo.html'),
      },
    },
  },
});
