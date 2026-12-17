import { defineConfig } from 'astro/config';
import solid from '@astrojs/solid-js';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [solid()],
  server: { port: 4330 },
  devToolbar: { enabled: false },
  vite: { plugins: [tailwindcss()] },
});
