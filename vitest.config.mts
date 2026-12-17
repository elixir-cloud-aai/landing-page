import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { version } from './package.json';

// Unit and component tests. `npm test` runs them once; `npm run
// test:coverage` also writes coverage/lcov.info for Codecov.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Next.js leaves JSX to its own compiler (tsconfig "jsx": "preserve"), so
  // tell Vite's compiler (Oxc) to compile it here.
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    environment: 'jsdom',
    // Set by next.config.js in the build
    env: { SITE_VERSION: version },
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/**/*.d.ts'],
    },
  },
});
