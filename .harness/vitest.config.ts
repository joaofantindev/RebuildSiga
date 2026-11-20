import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    include: ['**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: '.harness/coverage',
    },
  },
  resolve: {
    alias: {
      '@siga/shared': resolve(__dirname, '../packages/shared/src'),
      '@siga/domain': resolve(__dirname, '../packages/shared/src/domain'),
    },
  },
});
