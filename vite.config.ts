import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from 'tailwindcss';
// @ts-ignore -- autoprefixer does not bundle TypeScript declarations
import autoprefixer from 'autoprefixer';

export default defineConfig({
  plugins: [react()],
  base: './',
  css: {
    postcss: {
      plugins: [
        tailwindcss('./tailwind.config.js'),
        autoprefixer(),
      ],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
