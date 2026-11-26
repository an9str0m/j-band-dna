// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.new/config
export default defineConfig({
  site: 'https://j-band-dna.pages.dev',
  output: 'static',
  build: {
    format: 'directory',
  },
});
