import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.GITHUB_PAGES_BASE || '/',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
          if (id.includes('/src/data/exams/') || id.includes('\\src\\data\\exams\\')) {
            return 'data-exams';
          }
          if (id.includes('/src/data/domains/') || id.includes('\\src\\data\\domains\\')) {
            return 'data-curriculum';
          }
          if (
            id.includes('/src/components/diagrams/') ||
            id.includes('\\src\\components\\diagrams\\')
          ) {
            return 'diagrams';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: false,
  },
});
