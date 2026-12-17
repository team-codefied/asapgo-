import { defineConfig } from 'astro/config';
import solid from '@astrojs/solid-js';
import tailwindcss from '@tailwindcss/vite';
import pxtorem from 'postcss-pxtorem';

export default defineConfig({
  integrations: [solid()],
  server: { port: 4321 },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // CSS is authored in reference-mockup pixels (780px-wide screen) and scaled via rem.
    css: { postcss: { plugins: [pxtorem({ rootValue: 100, unitPrecision: 5, propList: ['*'], minPixelValue: 0, exclude: /node_modules[\\/](?!.*tailwindcss)/i })] } },
  },
});
