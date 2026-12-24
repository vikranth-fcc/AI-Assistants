/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Loaded only when a presentation is made. Prepared at start, so that the first use does not
  // make the dev server reload the page.
  optimizeDeps: { include: ['pptxgenjs'] },
  server: { port: 5173, strictPort: true },
  build: {
    // ECharts is about 605 KB minified, in its own file that loads only when a chart is first
    // shown. Every other file stays far below 500 KB. Raised with the user's approval (step 5).
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        // Libraries change less often than app code, so they get their own files and stay cached.
        // ECharts is split off by its dynamic import in src/charts/Chart.tsx.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'fluent', test: /node_modules[\\/]@(fluentui|griffel|floating-ui)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
