import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import portfolio from './tools/plugin.js';

export default defineConfig(({ isPreview }) => ({
  plugins: [react(), portfolio()],
  // every page is its own HTML file once built, so preview serves them that way
  appType: isPreview ? 'mpa' : 'spa',
  // the 3D part is one big file on purpose: it loads last, after everything else
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 800 },
}));
