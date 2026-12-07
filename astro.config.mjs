import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://yoginparmar.pages.dev',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always', format: 'directory' },
  compressHTML: true,
});
