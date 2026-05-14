import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/__tests__/**/*.{test,spec}.ts', '**/*.test.ts'],
    exclude: ['**/node_modules/**', '**/tests/**'],
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
});
