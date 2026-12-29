import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// One page per guide section, written by `npm run gen:guide` to zenderal/guide/<id>/, plus its sub-pages
// in zenderal/guide/<id>/<sub>/ (the Magic section's disciplines).
const GUIDE = resolve(import.meta.dirname, 'zenderal/guide');
const dirs = (p) => readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const guidePages = Object.fromEntries(
  dirs(GUIDE).flatMap((id) => [
    [`zenderalGuide-${id}`, resolve(GUIDE, id, 'index.html')],
    ...dirs(resolve(GUIDE, id)).map((sub) => [`zenderalGuide-${id}-${sub}`, resolve(GUIDE, id, sub, 'index.html')]),
  ])
);

export default defineConfig({
  // GitHub Pages serves the site under /<repo>/; the deploy workflow sets BASE_PATH
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        zenderal: resolve(import.meta.dirname, 'zenderal/index.html'),
        zenderalDocs: resolve(import.meta.dirname, 'zenderal/docs/index.html'),
        zenderalGuide: resolve(import.meta.dirname, 'zenderal/guide/index.html'),
        starCitizen: resolve(import.meta.dirname, 'star-citizen/index.html'),
        ...guidePages,
      },
    },
  },
});
