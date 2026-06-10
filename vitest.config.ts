/// <reference types="vitest" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/test/**',
        'src/**/*.d.ts',
        'src/**/index.ts',  // barrels
        'src/types/**',
        'src/data/**',     // mock data
        'src/i18n/locales/**',
      ],
      thresholds: {
        // 渐进提高：当前重点在 primitive/business 组件 + utils
        statements: 20,
        branches: 60,
        functions: 15,
        lines: 20,
      },
    },
  },
})
