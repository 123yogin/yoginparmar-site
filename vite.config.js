import { resolve } from 'node:path';
import { defineConfig } from 'vite';
// Two pages: the one-page site (index.html) and /audit (audit.html -> served at /audit by Cloudflare Pages).
export default defineConfig({
  build: { modulePreload: { polyfill: false }, rollupOptions: { input: { main: resolve(import.meta.dirname, 'index.html'), audit: resolve(import.meta.dirname, 'audit.html') } } },
});
