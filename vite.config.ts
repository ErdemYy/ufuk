/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

function inlineAppleTouchIcon(): Plugin {
  const iconPath = new URL('./public/apple-touch-icon-180.png', import.meta.url)
  return {
    name: 'ufuk-inline-apple-touch-icon',
    transformIndexHtml(html) {
      const dataUri = `data:image/png;base64,${readFileSync(iconPath).toString('base64')}`
      return html.replace('%TOUCH_ICON_DATA_URI%', dataUri)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  plugins: [
    inlineAppleTouchIcon(),
    react(),
    tailwindcss(),
    VitePWA({
      // Güncelleme kullanıcı onayıyla uygulanır; quiz, not, profil formu veya
      // geri yükleme sürerken otomatik yeniden yükleme yapılmaz (src/app/UpdatePrompt.tsx).
      registerType: 'prompt',
      injectRegister: false,
      manifest: false, // public/manifest.webmanifest kullanılır
      workbox: {
        cacheId: 'ufuk-v2',
        // Uygulama kabuğu, yazı tipleri, ikonlar, makale dizini, makale metinleri
        // (ayrı JS parçaları) ve quiz motoru kurulumda önbelleğe alınır.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'],
        globIgnores: ['brand/**', 'showcase/**'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: false,
        skipWaiting: false,
        runtimeCaching: [
          {
            // Makale görselleri: ilk görüntülemede önbelleğe alınır
            urlPattern: ({ request, sameOrigin }) => sameOrigin && request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'ufuk-images-v2',
              expiration: { maxEntries: 400, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      devOptions: { enabled: false },
    }),
  ],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react'
          if (id.includes('node_modules/react-router')) return 'router'
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion'
          if (id.includes('node_modules/dexie')) return 'dexie'
          return undefined
        },
      },
    },
  },
  server: { port: 5173, strictPort: true, host: '127.0.0.1' },
  preview: { port: 4173, strictPort: true, host: '127.0.0.1' },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
    css: false,
    // Bu makinede paralel işçi başlatma zaman aşımına uğruyor; dosyalar sırayla çalışır
    fileParallelism: false,
    testTimeout: 30_000,
  },
})
