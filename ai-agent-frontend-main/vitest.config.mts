import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['__tests__/**/*.test.{ts,tsx}'],
    css: false,
    // Some tests type a whole field one character at a time, which is slow
    // in jsdom. The default of 5 seconds is too tight for those.
    testTimeout: 20_000,
  },
});