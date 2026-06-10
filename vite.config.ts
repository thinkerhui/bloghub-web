import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Phase 0: 只生成 manifest，SW 走手写（避开 vite-plugin-pwa 0.20.5 + Node 18 + workbox-build CJS/ESM 兼容问题）
      strategies: 'generateSW',
      injectRegister: 'auto',
      disable: true,  // 关闭 SW 自动生成；SW 用手写的 public/sw.js
      manifest: {
        name: 'BLOGHUB · 博客汇',
        short_name: 'BLOGHUB',
        description: '聚合优质博客，发现值得阅读的内容',
        theme_color: '#FDF9F3',
        background_color: '#FDF9F3',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        lang: 'zh-CN',
        icons: [
          { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/pwa-128.png', sizes: '128x128', type: 'image/png' },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'query-vendor': ['@tanstack/react-query'],
          'i18n-vendor': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
        },
      },
    },
    commonjsOptions: {
      include: [/node_modules/, /workbox-build/, /workbox-window/],
      transformMixedEsModules: true,
    },
  },
  optimizeDeps: {
    include: ['workbox-build'],
  },
})
