import { defineConfig } from 'vitest/config'
import path from 'path'

// Node environment is enough for helper and registry tests. Component tests
// that need a DOM add `// @vitest-environment jsdom` at the top of the file,
// which keeps the default environment fast. Vite 8 / Oxc transpile .ts/.tsx natively.
export default defineConfig({
  // React 19 automatic JSX runtime — components don't import React, so the
  // classic runtime would throw "React is not defined".
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    environment: 'node',
    include: ['src/**/__tests__/**/*.test.{ts,tsx}'],
  },
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
})
