import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// The design kit (public/assets) is loaded as plain files, so Vite's own output goes to _v/.
export default defineConfig({
  build: {
    assetsDir: '_v',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        credits: resolve(import.meta.dirname, 'credits.html'),
      },
    },
  },
});
