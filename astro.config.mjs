import { defineConfig } from 'astro/config';
import posterThumbnails from './src/integrations/poster-thumbnails.mjs';

export default defineConfig({
  site: 'https://www.gaps.ssr.upm.es',
  output: 'static',
  trailingSlash: 'always',
  publicDir: './public',
  integrations: [posterThumbnails],
  redirects: {
    '/activities/': '/filling-the-gaps/',
  },
});
